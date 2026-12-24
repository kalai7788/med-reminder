import { test } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../server.mjs";
import {
  local,
  shift,
  blank,
  apply,
  list,
  status,
  remaining,
} from "../src/core.js";
import { reminders } from "../notify.mjs";
import { change, preferences } from "../schema.mjs";
import { randomUUID } from "node:crypto";
const id = randomUUID(),
  day = local("Asia/Kolkata").date;
const med = {
  type: "medicine",
  id,
  value: {
    name: "Example",
    dose: "Sample",
    days: [0, 1, 2, 3, 4, 5, 6],
    times: ["08:00", "18:00"],
    units: 2,
    low: 4,
    start: day,
    end: "",
    notes: "",
    paused: false,
    stock: 10,
    color: "purple",
    photo: "",
  },
};
const make = () =>
  apply(blank(), structuredClone(med), "Patient", Date.now() - 500);
const log = {
  type: "log",
  status: "taken",
  key: day + "|" + id + "|08:00",
  previous: 0,
  note: "",
};
test("Different date and time slots are independent and stale duplicate writes fail", () => {
  const plan = make();
  apply(plan, log, "Patient");
  assert.equal(list(plan, day)[0].log.status, "taken");
  assert.throws(() => apply(plan, log, "Patient"));
  assert.equal(list(plan, day)[1].log, undefined);
  assert.equal(list(plan, shift(day, 1))[0].log, undefined);
  assert.equal(remaining(plan.meds[0], plan), 8);
  apply(
    plan,
    { ...log, status: "undo", previous: plan.logs[log.key].at },
    "Patient",
  );
  assert.equal(remaining(plan.meds[0], plan), 10);
});
test("Shift dates and parse local time across month boundaries", () => {
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
  assert.deepEqual(local("Asia/Kolkata", new Date("2026-12-31T18:30:00Z")), {
    date: "2027-01-01",
    time: "00:00",
  });
});
test("Changes apply to a single medication and keep past schedule versions", () => {
  const plan = make();
  apply(
    plan,
    { ...med, value: { ...med.value, name: "Changed", paused: true } },
    "Patient",
    Date.now() + 86400000,
  );
  assert.equal(plan.meds.length, 1);
  assert.equal(list(plan, day)[0].name, "Example");
  assert.equal(list(plan, shift(day, 1)).length, 0);
});
test("Family alerts respect the grace period, snoozes and skips", () => {
  const plan = make(),
    at = (time) => ({ date: day, time });
  assert.equal(reminders(plan, at("08:03"), true).length, 1);
  assert.equal(reminders(plan, at("08:29"), false).length, 0);
  assert.equal(reminders(plan, at("08:30"), false).length, 1);
  apply(plan, { ...log, status: "snooze" }, "Patient");
  assert.equal(reminders(plan, at("08:30"), false).length, 0);
  apply(
    plan,
    { ...log, status: "skipped", previous: plan.logs[log.key].at },
    "Patient",
  );
  assert.equal(reminders(plan, at("08:30"), false).length, 0);
  assert.equal(status(list(plan, day)[0], day, at("08:40"), 30), "skipped");
});
test("Reject invalid times, duplicated times, invalid zone and unsafe push URLs", () => {
  for (const times of [["03:04", "03:04"], ["24:00"], []])
    assert.equal(
      change.safeParse({ ...med, value: { ...med.value, times } }).success,
      false,
    );
  assert.equal(
    change.safeParse({
      type: "profile",
      value: { zone: "x", contact: "", phone: "", grace: 10, notes: "" },
    }).success,
    false,
  );
  assert.equal(
    preferences.safeParse({
      email: false,
      digest: false,
      whatsapp: false,
      number: "",
      push: {
        endpoint: "https://localhost/",
        keys: { p256dh: "x", auth: "x" },
      },
    }).success,
    false,
  );
});
test("Session isolation, explicit sharing, single use codes, management, revocation, logout", async (t) => {
  const app = makeServer();
  await new Promise((done) => app.listen(0, "127.0.0.1", done));
  t.after(() => app.close());
  const api = async (body, cookie = "", status = 200) => {
    const response = await fetch(
      "http://127.0.0.1:" + app.address().port + "/api",
      {
        method: "POST",
        headers: {
          cookie,
          "content-type": "application/json",
          "x-meditrack": "1",
        },
        body: JSON.stringify(body),
      },
    );
    const data = await response.json();
    assert.equal(response.status, status, JSON.stringify(data));
    return {
      ...data,
      cookie: response.headers.get("set-cookie")?.split(";")[0],
    };
  };
  const register = (name) =>
    api({
      cmd: "signup",
      name,
      role: "both",
      email: name + "@example.test",
      password: "example-password",
    });
  const p = await register("patient"),
    c = await register("carer");
  const read = { cmd: "read", id: p.id };
  await api(read, "", 401);
  await api(read, c.cookie, 403);
  const update = { cmd: "change", action: med, id: p.id, rev: 0 };
  await api(update, p.cookie);
  await api(update, p.cookie, 409);
  for (const mode of ["view", "manage"]) {
    const { code } = await api({ cmd: "invite", mode, days: 1 }, p.cookie);
    await api({ cmd: "join", code }, c.cookie);
    await api({ cmd: "join", code }, c.cookie, 400);
    const v = await api(read, c.cookie);
    assert.equal(v.mode, mode);
    assert.equal(v.plan.meds.length, 1);
    await api(
      { ...update, rev: v.rev, action: log },
      c.cookie,
      mode === "view" ? 403 : 200,
    );
    await api({ cmd: "invite", id: p.id, mode, days: 1 }, c.cookie, 403);
    await api({ cmd: "revoke", member: c.id }, p.cookie);
    await api(read, c.cookie, 403);
  }
  assert.equal((await api(read, p.cookie)).plan.logs[log.key].actor, "carer");
  await api({ cmd: "logout" }, p.cookie);
  await api(read, p.cookie, 401);
  const login = await api({
    cmd: "login",
    email: "patient@example.test",
    password: "example-password",
  });
  assert.equal((await api(read, login.cookie)).name, "patient");
});
