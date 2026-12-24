import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { account, role, change, preferences } from "./schema.mjs";
import { apply, blank, local, list, shift } from "./src/core.js";
import { channels, deliver, reminders } from "./notify.mjs";
const hash = (s) => createHash("sha256").update(s).digest("hex");
const token = () => randomBytes(24).toString("hex");
const derive = (pass, salt) =>
  promisify(scrypt)(pass, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 67108864 });
const hour = 3600000;
function guard(ok, msg = "Access denied", code = 403) {
  if (!ok) throw Object.assign(Error(msg), { code });
}
export function makeServer(file = ":memory:") {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS people(id TEXT PRIMARY KEY,email TEXT UNIQUE,name TEXT,role TEXT,salt TEXT,pw BLOB,prefs TEXT);
 CREATE TABLE IF NOT EXISTS sessions(key TEXT PRIMARY KEY,user TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,rev INTEGER,body TEXT);
 CREATE TABLE IF NOT EXISTS codes(key TEXT PRIMARY KEY,owner TEXT,expires INTEGER,until INTEGER,mode TEXT);
 CREATE TABLE IF NOT EXISTS access(owner TEXT,member TEXT,until INTEGER,mode TEXT,PRIMARY KEY(owner,member));
 CREATE TABLE IF NOT EXISTS sent(key TEXT PRIMARY KEY,at INTEGER);`);
  const get = (q, ...v) => db.prepare(q).get(...v),
    all = (q, ...v) => db.prepare(q).all(...v),
    run = (q, ...v) => db.prepare(q).run(...v);
  const rates = new Map();
  function bump(key, max) {
    const n = rates.get(key) || 0;
    guard(n < max, "Please try again later", 429);
    rates.set(key, n + 1);
  }
  const limiter = setInterval(() => rates.clear(), 60000).unref();
  const people = (id) => get("select * from people where id=?", id);
  const save = (id, rev, body) => {
    const data = JSON.stringify(body);
    guard(
      data.length < 18000000,
      "Profile storage full. Remove an old attachment.",
      413,
    );
    guard(
      run(
        "update plans set rev=rev+1,body=? where id=? and rev=?",
        data,
        id,
        rev,
      ).changes,
      "Refresh the updated schedule",
      409,
    );
  };
  async function api(req, res, b) {
    const now = Date.now();
    const key = hash(
      req.headers.cookie?.match(/(?:^|; )mt=([a-f0-9]+)/)?.[1] || "",
    );
    const user = people(
      get("select user from sessions where key=? and expires>?", key, now)
        ?.user || "",
    );
    const cmd = b.cmd;
    if (cmd === "signup" || cmd === "login") {
      bump("auth" + req.socket.remoteAddress, 20);
      const { email, password } = account.parse(b);
      const row = get("select * from people where email=?", email);
      const salt = row?.salt || token(),
        pw = await derive(password, salt);
      let id = row?.id;
      if (cmd === "signup") {
        guard(!row, "Could not create this account", 409);
        id = randomUUID();
        const name = z.string().trim().min(1).max(60).parse(b.name);
        run(
          "insert into people values(?,?,?,?,?,?,?)",
          id,
          email,
          name,
          role.parse(b.role),
          salt,
          pw,
          "{}",
        );
        run("insert into plans values(?,0,?)", id, JSON.stringify(blank()));
      } else
        guard(
          row && timingSafeEqual(row.pw, pw),
          "Check email and password",
          401,
        );
      const session = token();
      run(
        "insert into sessions values(?,?,?)",
        hash(session),
        id,
        now + 24 * hour,
      );
      res.setHeader(
        "Set-Cookie",
        "mt=" +
          session +
          "; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400" +
          (process.env.ORIGIN?.startsWith("https://") ? "; Secure" : ""),
      );
      return { id };
    }
    if (cmd === "logout") {
      run("delete from sessions where key=?", key);
      res.setHeader(
        "Set-Cookie",
        "mt=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0",
      );
      return {};
    }
    guard(user, "Please sign in", 401);
    const uid = user.id;
    bump(uid, 120);
    if (cmd === "join") {
      const code = get(
        "select * from codes where key=? and expires>?",
        hash(String(b.code).trim()),
        now,
      );
      guard(code && code.owner !== uid, "Invalid or expired invitation", 400);
      run(
        "insert or replace into access values(?,?,?,?)",
        code.owner,
        uid,
        code.until,
        code.mode,
      );
      run("delete from codes where key=?", code.key);
      return { id: code.owner };
    }
    if (cmd === "prefs") {
      const p = preferences.parse(b.value);
      const allowed = (process.env.VERIFIED_RECIPIENTS || "")
        .split(",")
        .map((x) => x.trim());
      guard(
        !(p.email || p.digest) || allowed.includes(user.email),
        "Ask the administrator to verify your email first",
        400,
      );
      guard(
        !p.whatsapp || allowed.includes(user.email + ":" + p.number),
        "Ask the administrator to verify this number first",
        400,
      );
      guard(!p.whatsapp || p.number, "Enter a WhatsApp number", 400);
      run("update people set prefs=? where id=?", JSON.stringify(p), uid);
      return {};
    }
    const id = b.id || uid,
      own = id === uid;
    const mode = own
      ? "owner"
      : get(
          "select mode from access where owner=? and member=? and until>?",
          id,
          uid,
          now,
        )?.mode;
    guard(mode);
    const patient = people(id);
    const row = get("select * from plans where id=?", id),
      plan = JSON.parse(row.body);
    if (cmd === "read") {
      const profiles = all(
        "select p.id,p.name from people p where p.id=? or p.id in (select owner from access where member=? and until>?) order by p.name",
        uid,
        uid,
        now,
      );
      const team = all(
        "select p.name,p.id,a.mode,a.until from people p join access a on p.id=a.member where owner=? and until>?",
        id,
        now,
      );
      return {
        user: { id: uid, name: user.name, role: user.role },
        id,
        name: patient.name,
        mode,
        profiles,
        team,
        rev: row.rev,
        plan,
        channels,
        prefs: JSON.parse(user.prefs),
      };
    }
    if (cmd === "invite") {
      guard(own);
      const code = token(),
        until =
          now + 24 * hour * z.number().int().min(1).max(365).parse(b.days);
      run(
        "insert into codes values(?,?,?,?,?)",
        hash(code),
        uid,
        now + hour,
        until,
        z.enum(["view", "manage"]).parse(b.mode),
      );
      return { code };
    }
    if (cmd === "cancelInvites") {
      guard(own);
      run("delete from codes where owner=?", uid);
      return {};
    }
    if (cmd === "revoke") {
      guard(own);
      run(
        "delete from access where owner=? and member=?",
        uid,
        String(b.member),
      );
      run("delete from codes where owner=?", uid);
      return {};
    }
    if (cmd === "change") {
      guard(mode !== "view");
      const a = change.parse(b.action);
      guard(
        own || (!["profile", "file"].includes(a.type) && a.group !== "files"),
      );
      guard(b.rev === row.rev, "Schedule changed. Refresh and try again.", 409);
      try {
        apply(plan, a, user.name, now);
      } catch {
        guard(false, "Schedule changed. Check the latest entry.", 409);
      }
      save(id, row.rev, plan);
      return {};
    }
    guard(false, "Unknown request", 400);
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    );
    try {
      if (req.url === "/api") {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        guard(
          req.method === "POST" &&
            req.headers["content-type"] === "application/json" &&
            req.headers["x-meditrack"] === "1",
        );
        guard(
          !req.headers.origin ||
            req.headers.origin ===
              (process.env.ORIGIN || "http://" + req.headers.host),
        );
        let body = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          body += chunk;
          guard(body.length < 4700000, "File too large", 413);
        }
        const out = await api(req, res, JSON.parse(body));
        res.end(JSON.stringify(out));
        return;
      }
      const path = req.url === "/" ? "/index.html" : req.url;
      guard(
        /^\/[\w./-]+$/.test(path) && !path.includes(".."),
        "Not found",
        404,
      );
      let file;
      try {
        file = readFileSync("./dist" + path);
      } catch {
        guard(false, "Not found", 404);
      }
      res.setHeader(
        "Content-Type",
        {
          js: "text/javascript",
          css: "text/css",
          html: "text/html",
          svg: "image/svg+xml",
          woff2: "font/woff2",
          wasm: "application/wasm",
        }[path.split(".").pop()] || "application/octet-stream",
      );
      res.end(file);
    } catch (e) {
      const valid = e instanceof z.ZodError || e instanceof SyntaxError;
      res.statusCode = valid ? 400 : typeof e.code === "number" ? e.code : 500;
      res.end(
        JSON.stringify({
          error: valid
            ? "Check the form fields and try again"
            : res.statusCode === 500
              ? "Unable to complete request"
              : e.message,
        }),
      );
    }
  });
  let working = false;
  async function tick() {
    if (working) return;
    working = true;
    try {
      const at = Date.now();
      run("delete from sessions where expires<=?", at);
      run("delete from codes where expires<=?", at);
      run("delete from sent where at<?", at - 30 * 24 * hour);
      for (const { id, body } of all("select * from plans")) {
        const plan = JSON.parse(body),
          now = local(plan.zone);
        for (const person of all(
          "select * from people where id=? or id in (select member from access where owner=? and until>?)",
          id,
          id,
          at,
        )) {
          const prefs = JSON.parse(person.prefs);
          const events = reminders(plan, now, id === person.id);
          if (
            prefs.digest &&
            now.time >= "18:00" &&
            new Date(now.date).getUTCDay() === 0
          ) {
            const week = Array.from({ length: 7 }, (_, i) =>
              list(plan, shift(now.date, -i)),
            ).flat();
            events.push({
              key: "digest" + now.date,
              body:
                "Weekly summary: " +
                week.filter((e) => e.log?.status === "taken").length +
                " of " +
                week.length +
                " scheduled doses recorded as taken. Review details in MediTrack.",
              digest: true,
            });
          }
          for (const event of events)
            for (const channel of ["email", "push", "whatsapp"]) {
              const allowed = (process.env.VERIFIED_RECIPIENTS || "")
                .split(",")
                .map((x) => x.trim());
              if (
                (channel === "email" && !allowed.includes(person.email)) ||
                (channel === "whatsapp" &&
                  !allowed.includes(person.email + ":" + prefs.number))
              )
                continue;
              if (
                id !== person.id &&
                !get(
                  "select 1 from access where owner=? and member=? and until>?",
                  id,
                  person.id,
                  Date.now(),
                )
              )
                continue;
              if (
                !channels[channel === "email" ? "mail" : channel] ||
                !(event.digest ? channel === "email" : prefs[channel])
              )
                continue;
              const key = hash(
                JSON.stringify([id, person.id, event.key, channel]),
              );
              if (
                !run("insert or ignore into sent values(?,?)", key, at).changes
              )
                continue;
              try {
                await deliver(person, event, channel);
              } catch {
                run("delete from sent where key=?", key);
                console.warn("Delivery unavailable:", channel);
              }
            }
        }
      }
    } finally {
      working = false;
    }
  }
  const timer = setInterval(
    () => tick().catch(() => console.warn("Reminder scan failed")),
    60000,
  ).unref();
  server.on("close", () => {
    clearInterval(timer);
    clearInterval(limiter);
    db.close();
  });
  return server;
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  process.umask(0o077);
  mkdirSync("data", { recursive: true });
  makeServer("data/meditrack.sqlite").listen(
    Number(process.env.PORT || 4173),
    process.env.HOST || "127.0.0.1",
    () => console.log("MediTrack server listening"),
  );
}
