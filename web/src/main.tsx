import { createRoot } from "react-dom/client";
import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  LayoutDashboard,
  Pill,
  CalendarDays,
  Users,
  FolderHeart,
  Settings,
  History,
  Bell,
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Clock3,
  ArrowRight,
  Ellipsis,
  Menu,
  X,
  CalendarPlus,
  LogOut,
  Moon,
  Sun,
  ChevronDown,
  Phone,
  Download,
  Printer,
  Eye,
  Trash2,
  FileText,
  Pencil,
  Pause,
  Play,
  Globe2,
  RefreshCw,
  ShoppingBag,
  AlarmClock,
  CalendarCheck,
  Inbox,
} from "lucide-react";
import { apply, history, list, local, shift, status, remaining } from "./core";
import {
  type State,
  type Action,
  type Dose,
  type Medicine,
  type Version,
  type Attachment,
  api,
  uid,
  preview,
  demo,
  colors,
  defaults,
  clock,
  fileURL,
} from "./model";
import "./style.css";
const pages = [
  "Overview",
  "Medications",
  "Calendar",
  "History",
  "Appointments",
  "Prescriptions",
  "Care circle",
  "Settings",
];
const icons = [
  LayoutDashboard,
  Pill,
  CalendarDays,
  History,
  CalendarCheck,
  FolderHeart,
  Users,
  Settings,
];
const ta: Record<string, string> = {
  "Open roles": "பணிகள்",
  Active: "செயலில்",
  Paused: "இடைநிறுத்தம்",
  "View only": "பார்க்க மட்டும்",
  "Can manage": "நிர்வகிக்கலாம்",
  Revoke: "நீக்கு",
  "Invite caregiver": "பராமரிப்பாளரை அழைக்க",
  "Join care circle": "குடும்பத்தில் இணைய",
  "Shared with me": "என்னுடன் பகிரப்பட்டது",
  "Enter invitation code": "அழைப்புக் குறியீடு",
  "My QR card": "என் QR அட்டை",
  "Create QR card": "QR அட்டை உருவாக்கு",
  "Visit summary": "சந்திப்பு சுருக்கம்",
  "Dose history": "மருந்து வரலாறு",
  "Print / Save PDF": "அச்சிடு / PDF சேமி",
  "Edit profile": "விவரங்களை மாற்று",
  "No prescriptions saved": "மருந்துச் சீட்டு இல்லை",
  "No active caregivers.": "பராமரிப்பாளர் இல்லை",
  "Spoken reminders while open": "தளம் திறந்திருக்கும்போது குரல் நினைவூட்டல்",
  "Delivery preferences": "அறிவிப்பு விருப்பங்கள்",
  "Offline access": "இணையமற்ற பயன்பாடு",
  "Save on this device": "இந்தச் சாதனத்தில் சேமி",
  Download: "பதிவிறக்கு",
  View: "பார்க்க",
  "Delivery requires the server-backed website.": "அறிவிப்புகளுக்கு சேவையகம் தேவை",
  "Invitation code": "அழைப்புக் குறியீடு",
  Connect: "இணை",
  "Generate QR": "QR உருவாக்கு",
  "Create invitation": "அழைப்பு உருவாக்கு",
  "Reason for skipping (optional)": "தவிர்ப்பதற்கான காரணம்",
  "Alert family after (minutes)": "குடும்பத்துக்கு தெரிவிக்க (நிமிடங்கள்)",
  "Access length in days (1–365)": "அனுமதி நாட்கள் (1–365)",
  "Target time zone": "இலக்கு நேர மண்டலம்",
  "Alert after": "தெரிவிக்கும் நேரம்",

  Overview: "கண்ணோட்டம்",
  Medications: "மருந்துகள்",
  Calendar: "நாட்காட்டி",
  History: "வரலாறு",
  Appointments: "சந்திப்புகள்",
  Prescriptions: "மருந்துச் சீட்டுகள்",
  "Care circle": "குடும்பம்",
  Settings: "அமைப்புகள்",
  "Add medication": "மருந்து சேர்க்க",
  Today: "இன்று",
  Upcoming: "அடுத்து",
  Taken: "எடுத்தது",
  Skipped: "தவிர்த்தது",
  Unconfirmed: "உறுதியாகவில்லை",
  Due: "நேரமாகிவிட்டது",
  Snoozed: "ஒத்திவைத்தது",
  "Mark taken": "எடுத்துவிட்டேன்",
  Skip: "தவிர்க்க",
  "Snooze 10 min": "10 நிமிடம் கழித்து",
  "Medication schedule": "மருந்து அட்டவணை",
  "Upcoming visits": "அடுத்த சந்திப்பு",
  "Refill reminders": "மருந்து இருப்பு",
  "View all": "அனைத்தும்",
  "Daily progress": "இன்றைய முன்னேற்றம்",
  "doses taken": "வேளைகள் எடுத்தது",
  Save: "சேமி",
  Cancel: "ரத்து",
  Undo: "திரும்பப் பெறு",
  "New appointment": "புதிய சந்திப்பு",
  Name: "பெயர்",
  "Medication name": "மருந்தின் பெயர்",
  Dose: "அளவு",
  Times: "நேரம்",
  Instructions: "குறிப்புகள்",
  "Start date": "தொடக்கம்",
  "End date": "முடிவு",
  "Units per dose": "ஒரு நேரத்திற்கான எண்ணிக்கை",
  Stock: "இருப்பு",
  "Refill at": "குறைந்த இருப்பு",
  "No scheduled doses": "மருந்து இல்லை",
  "Good morning": "காலை வணக்கம்",
  "Good afternoon": "மதிய வணக்கம்",
  "Good evening": "மாலை வணக்கம்",
  left: "மீதம்",
  Patient: "நோயாளி",
  Caregiver: "பராமரிப்பாளர்",
  Notifications: "அறிவிப்புகள்",
  "Large text": "பெரிய எழுத்து",
  "Dark mode": "இருண்ட தோற்றம்",
  "Sign out": "வெளியேறு",
  "Demo mode": "மாதிரி",
  All: "அனைத்தும்",
  Profile: "சுயவிவரம்",
  "Edit medication": "மருந்தை மாற்று",
  Photo: "படம்",
  Notes: "குறிப்புகள்",
  Date: "தேதி",
  Time: "நேரம்",
  Language: "மொழி",
  Weekly: "வாராந்திர",
  Monthly: "மாதாந்திர",
  "Download report": "அறிக்கை பதிவிறக்கம்",
  "No appointments": "சந்திப்புகள் இல்லை",
  "Emergency contact": "அவசரத் தொடர்பு",
  Phone: "தொலைபேசி",
  "Shopping list": "வாங்கும் பட்டியல்",
  Listen: "கேட்க",
  "Add prescription": "சீட்டு சேர்க்க",
  "Travel mode": "பயண நிலை",
  Account: "கணக்கு",
  "Repeat on": "மீண்டும்",
  Medication: "மருந்து",
  Schedule: "அட்டவணை",
  "Select date": "தேதி தேர்வு",
  Refresh: "புதுப்பி",
  Manage: "நிர்வகி",
  "No alerts": "அறிவிப்பு இல்லை",
  "View schedule": "அட்டவணை",
  units: "மாத்திரைகள்",
  "No refills due": "போதிய இருப்பு",
  Personal: "தனிப்பட்ட",
  "Time zone": "நேர மண்டலம்",
  Archive: "காப்பகம்",
  "Activity log": "செயல் பதிவு",
  "Today’s doses": "இன்றைய மருந்துகள்",
};
const label: Record<string, string> = {
  taken: "Taken",
  skipped: "Skipped",
  unconfirmed: "Unconfirmed",
  snooze: "Snoozed",
  due: "Due",
  upcoming: "Upcoming",
};
const initials = (s: string) =>
  s
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const get = (f: FormData, n: string) => String(f.get(n) || "").trim();
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Please retry";
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="row modalhead">
        <h2>{title}</h2>
        <button aria-label="Close" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Brand() {
  return (
    <div className="brand">
      <img src="/mark.svg" alt="" />
      Medi<span>Track</span>
    </div>
  );
}
function Login({ enter }: { enter: (s: State, isDemo: boolean) => void }) {
  const [signup, set] = useState(false),
    [error, err] = useState(""),
    [busy, wait] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    err("");
    try {
      await api({
        cmd: signup ? "signup" : "login",
        ...Object.fromEntries(new FormData(e.currentTarget)),
      });
      enter(await api({ cmd: "read" }), false);
    } catch (e) {
      err(message(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="login">
      <form onSubmit={submit}>
        <Brand />
        <h1>{signup ? "Create an account" : "Welcome back"}</h1>
        <p>Keep your care routine in one place.</p>
        {signup && (
          <>
            <label>
              Full name
              <input required maxLength={60} name="name" />
            </label>
            <label>
              I manage
              <select name="role">
                <option value="patient">My own schedule</option>
                <option value="caregiver">Someone else’s care</option>
                <option value="both">Both</option>
              </select>
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            minLength={10}
            maxLength={128}
            placeholder="10 or more characters"
            required
            autoComplete={signup ? "new-password" : "current-password"}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {signup ? "Create account" : "Sign in"}
        </button>
        <button type="button" onClick={() => set(!signup)}>
          {signup ? "Already registered? Sign in" : "Create an account"}
        </button>
        <button
          type="button"
          className="soft"
          onClick={() => enter(demo(), true)}
        >
          Explore demo data <ArrowRight />
        </button>
        <small>
          Use test data until your hosting and privacy controls have been
          reviewed.
        </small>
      </form>
    </div>
  );
}
function App() {
  const [s, set] = useState<State | null>(() => (preview ? demo() : null)),
    [sample, setDemo] = useState(preview),
    [loading, load] = useState(!preview);
  const [page, go] = useState(0),
    [open, popup] = useState(""),
    [menu, menuSet] = useState(false),
    [date, choose] = useState(""),
    [tick, tock] = useState(0),
    [error, err] = useState(""),
    [toast, say] = useState(""),
    [busy, wait] = useState(false);
  const [selected, pick] = useState<Dose>(),
    [edit, editing] = useState<Medicine>(),
    [times, timeSet] = useState<string[]>([]),
    [color, paint] = useState("purple"),
    [filter, filterBy] = useState("All"),
    [period, periodSet] = useState(7),
    [month, monthSet] = useState(""),
    [code, codeSet] = useState(""),
    [qr, setQr] = useState(""),
    [ocr, setOcr] = useState(""),
    [file, setFile] = useState(""),
    [offline, offlineSet] = useState(!navigator.onLine),
    [draftFile, showFile] = useState<Attachment>();
  const [lang, language] = useState(localStorage.mtLang || "en"),
    [dark, theme] = useState(localStorage.mtDark === "true"),
    [large, size] = useState(localStorage.mtLarge === "true");
  const [device, setDevice] = useState(localStorage.mtDevice === "true"),
    [sound, speak] = useState(false);
  const t = (x: string) => (lang === "ta" ? ta[x] || x : x);
  const locale = lang === "ta" ? "ta-IN" : "en-US";
  const fmt = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Date(day + "T12:00Z").toLocaleDateString(locale, {
      ...options,
      timeZone: "UTC",
    });
  const stamp = (at: number) =>
    new Date(at).toLocaleString(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: s?.plan.zone,
    });
  const show = (type: string) => {
    err("");
    popup(type);
    codeSet("");
    setQr("");
    setOcr("");
    setFile("");
    menuSet(false);
  };
  const nav = (i: number) => {
    go(i);
    show("");
    choose("");
    monthSet("");
    window.scrollTo(0, 0);
  };
  const enter = (v: State, d: boolean) => {
    set(v);
    setDemo(d);
    nav(0);
    load(false);
  };
  const [dest, setDest] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  const notices = useRef(new Set<string>());
  const latest = useRef(s);
  latest.current = s;
  const lock = useRef(false);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.className =
      (dark ? "dark " : "") + (large ? "large" : "");
    localStorage.mtDark = dark;
    localStorage.mtLarge = large;
    localStorage.mtLang = lang;
  }, [lang, dark, large]);
  useEffect(() => {
    if (!preview)
      api({ cmd: "read" })
        .then((x) => enter(x, false))
        .catch(() => {
          if (!navigator.onLine && localStorage.mtCache)
            set(JSON.parse(localStorage.mtCache));
          else if (navigator.onLine) {
            localStorage.removeItem("mtCache");
            localStorage.removeItem("mtDevice");
            setDevice(false);
          }
        })
        .finally(() => load(false));
    const pulse = () => {
      offlineSet(!navigator.onLine);
      tock(Date.now());
    };
    const id = setInterval(pulse, 20000);
    window.addEventListener("online", pulse);
    window.addEventListener("offline", pulse);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", pulse);
      window.removeEventListener("offline", pulse);
    };
  }, []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => say(""), 3500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  function fail(e: unknown) {
    err(message(e));
    if ((e as { code?: number }).code === 401) {
      set(null);
      localStorage.removeItem("mtCache");
      localStorage.removeItem("mtDevice");
      setDevice(false);
      speak(false);
    }
  }
  async function sync(id?: string) {
    const v = latest.current;
    const next: State = await api({ cmd: "read", id: id || v?.id });
    if (latest.current !== v) return;
    if (v && next.user.id !== v.user.id) {
      localStorage.removeItem("mtCache");
      set(null);
      return;
    }
    set(next);
  }
  useEffect(() => {
    if (!s || sample) return;
    if (device && s.mode === "owner") {
      try {
        localStorage.mtCache = JSON.stringify({
          ...s,
          plan: {
            ...s.plan,
            files: [],
            meds: s.plan.meds.map((m) => ({
              ...m,
              versions: m.versions.map((v) => ({ ...v, photo: "" })),
            })),
          },
          prefs: {},
        });
      } catch {
        say("Unable to cache schedule");
      }
    } else localStorage.removeItem("mtCache");
  }, [s, device, sample]);
  useEffect(() => {
    if (!s || sample || offline || busy || open) return;
    const queue = JSON.parse(localStorage.mtQueue || "[]") as {
      id: string;
      action: Action;
      rev: number;
    }[];
    async function refresh() {
      if (!s || lock.current) return;
      try {
        for (const q of [...queue]) {
          if (q.id !== s.user.id) continue;
          await api({ cmd: "change", id: q.id, rev: q.rev, action: q.action });
          queue.splice(queue.indexOf(q), 1);
          for (const pending of queue) if (pending.id === q.id) pending.rev++;
          localStorage.mtQueue = JSON.stringify(queue);
        }
        await sync();
      } catch (e) {
        if ((e as { code?: number }).code === 403) {
          await sync(s.user.id);
          nav(0);
        } else fail(e);
      }
    }
    if (tick || queue.length) void refresh();
  }, [tick, offline, open]);
  useEffect(() => {
    if (!s || offline || !sound || s.mode !== "owner") return;
    const now = local(s.plan.zone);
    for (const d of list(s.plan, now.date) as Dose[]) {
      if (
        status(d, now.date, now, s.plan.grace) !== "due" ||
        notices.current.has(d.key + String(d.log?.until))
      )
        continue;
      notices.current.add(d.key + String(d.log?.until));
      if ("speechSynthesis" in window) {
        const msg = new SpeechSynthesisUtterance(
          lang === "ta"
            ? "உங்கள் மருந்து அட்டவணையைச் சரிபார்க்கவும்"
            : "Check your medication schedule",
        );
        msg.lang = lang === "ta" ? "ta-IN" : "en-IN";
        speechSynthesis.speak(msg);
      }
    }
  }, [tick, sound]);
  if (loading)
    return (
      <div className="login">
        <Brand />
      </div>
    );
  if (!s) return <Login enter={enter} />;
  const state = s,
    { plan, user, mode } = s,
    own = mode === "owner",
    manage = mode !== "view",
    now = local(plan.zone),
    today = now.date,
    day = date || today;
  const doses = list(plan, day) as Dose[],
    done = doses.filter((d) => d.log?.status === "taken").length;
  const pct = doses.length ? Math.round((done / doses.length) * 100) : 0;
  const weekStart = shift(
    day,
    -((new Date(day + "T12:00Z").getUTCDay() + 6) % 7),
  );
  const meds = plan.meds.map((m) => ({
    ...m,
    ...m.versions.at(-1)!,
    left: Math.max(0, remaining(m, plan)),
  }));
  const low = meds.filter(
    (m) => !m.paused && m.left <= m.low && (!m.end || m.end >= today),
  );
  const visits = [...plan.visits].sort((a, b) =>
      (a.date + a.time).localeCompare(b.date + b.time),
    ),
    upcoming = visits.filter((v) => v.date + v.time >= today + now.time);
  const alerts = [shift(today, -1), today]
    .flatMap((date) =>
      (list(plan, date) as Dose[]).map((d) => ({
        ...d,
        date,
        state: status(d, date, now, plan.grace),
      })),
    )
    .filter((d) => ["unconfirmed", "due"].includes(d.state));
  const version = edit?.versions.at(-1);
  const isTa = lang === "ta";
  const profile = s.profiles.find((p) => p.id === s.id) ?? {
    id: s.id,
    name: s.name,
  };
  const rows = Array.from({ length: period }, (_, i) =>
    shift(today, -i),
  ).flatMap((date) =>
    (history(plan, date) as Dose[]).map((d) => ({
      ...d,
      date,
      state: status(d, date, now, plan.grace),
    })),
  );
  const currentMonth = (month || day).slice(0, 7) + "-01";
  const first = shift(
    currentMonth,
    -((new Date(currentMonth + "T12:00Z").getUTCDay() + 6) % 7),
  );
  const greet =
    +now.time.slice(0, 2) < 12
      ? "Good morning"
      : +now.time.slice(0, 2) < 17
        ? "Good afternoon"
        : "Good evening";
  const title =
    page === 0
      ? own
        ? t(greet) + ", " + s.name.split(" ")[0]
        : s.name
      : t(pages[page]);
  async function action(a: Action) {
    if (sample || offline) {
      if (!sample && (!own || !device || a.type !== "log"))
        throw Error("Reconnect to make this change");
      const next = structuredClone(state);
      apply(next.plan, a, user.name);
      if (!sample) {
        const queue = JSON.parse(localStorage.mtQueue || "[]");
        if (queue.some((q: { action: Action }) => q.action.key === a.key))
          throw Error("Reconnect before editing this pending entry");
        localStorage.mtQueue = JSON.stringify([
          ...queue,
          { id: user.id, rev: state.rev, action: a },
        ]);
      }
      set(next);
    } else {
      await api({ cmd: "change", id: state.id, rev: state.rev, action: a });
      await sync();
    }
  }
  async function run(fn: () => Promise<void>, text = "Saved", close = true) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    err("");
    try {
      await fn();
      if (close) show("");
      say(offline ? "Pending sync" : text);
    } catch (e) {
      fail(e);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const save = (a: Action) => run(() => action(a));
  const log = (d: Dose, value: string, note = "") =>
    save({
      type: "log",
      key: d.key,
      status: value,
      previous: d.log?.at || 0,
      note,
    });
  function editMed(m?: Medicine) {
    editing(m);
    const v = m?.versions.at(-1);
    timeSet(v?.times || ["08:00"]);
    paint(v?.color || colors[meds.length % 5]);
    show("medicine");
  }
  function form(fn: (f: FormData) => void) {
    return (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      err("");
      fn(new FormData(e.currentTarget));
    };
  }
  function input(
    n: string,
    l: string,
    val: string | number = "",
    type = "text",
    required = true,
  ) {
    return (
      <label>
        {t(l)}
        <input
          name={n}
          type={type}
          defaultValue={val}
          required={required}
          maxLength={type === "text" ? 100 : undefined}
          min={type === "number" ? 0 : undefined}
        />
      </label>
    );
  }
  const submit = (txt = "Save") => (
    <div className="end">
      <button type="button" onClick={() => show("")}>
        {t("Cancel")}
      </button>
      <button className="primary" disabled={busy}>
        {busy ? "…" : t(txt)}
      </button>
    </div>
  );
  const switcher = (name: string, on: boolean, fn: () => void) => (
    <button
      type="button"
      className="row toggle"
      role="switch"
      aria-checked={on}
      onClick={fn}
    >
      {t(name)}
      <i />
    </button>
  );
  function heading(title: string, button?: ReactNode) {
    return (
      <div className="row head">
        <h2>{t(title)}</h2>
        {button}
      </div>
    );
  }
  const add = (
    <button className="primary" onClick={() => editMed()}>
      <Plus />
      {t("Add medication")}
    </button>
  );
  const card = (child: ReactNode) => (
    <section className="card">{child}</section>
  );
  const empty = (msg: string) => (
    <p className="empty">
      <Inbox />
      {t(msg)}
    </p>
  );
  const arrow = (page: number) => (
    <button className="text" onClick={() => nav(page)}>
      {t("View all")}
      <ChevronRight />
    </button>
  );
  const dateButtons = (
    <div className="inline">
      <button
        className="icon"
        aria-label="Previous week"
        onClick={() => choose(shift(day, -7))}
      >
        <ChevronLeft />
      </button>
      <button className="small" onClick={() => choose("")}>
        {t("Today")}
      </button>
      <button
        className="icon"
        aria-label="Next week"
        onClick={() => choose(shift(day, 7))}
      >
        <ChevronRight />
      </button>
    </div>
  );
  const pill = (v: Version) => (
    <div className={"pillpic " + v.color}>
      {v.photo ? <img alt={v.name} src={v.photo} /> : <i />}
    </div>
  );
  const timeline = (
    <>
      {heading("Medication schedule", dateButtons)}
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => {
          const d = shift(weekStart, i);
          return (
            <button
              key={d}
              className={d === day ? "chosen" : d === today ? "today" : ""}
              aria-pressed={day === d}
              aria-label={fmt(d, { dateStyle: "full" })}
              onClick={() => choose(d)}
            >
              {fmt(d, { weekday: "short" })}
              <b>{+d.slice(-2)}</b>
            </button>
          );
        })}
      </div>
      {day !== today && <h3>{fmt(day, { dateStyle: "full" })}</h3>}
      {!doses.length && empty("No scheduled doses")}
      {doses.map((d) => {
        const st = status(d, day, now, plan.grace),
          past = ["taken", "skipped"].includes(st);
        return (
          <div key={d.key} className="dose">
            <b className="time">{clock(d.time)}</b>
            {pill(d)}
            <div className="grow">
              <strong>{d.name}</strong>
              <small>
                {d.dose}
                {d.notes ? " · " + d.notes : ""}
              </small>
              {!past && manage && day <= today && (
                <small className={"state " + st}>{t(label[st])}</small>
              )}
              {st === "snooze" && <small>{stamp(d.log!.until)}</small>}
            </div>
            {past || !manage || day > today ? (
              <span className={"badge " + st}>
                {st === "taken" && <Check />}
                {t(label[st])}
              </span>
            ) : (
              <button
                className="outline take"
                onClick={() => {
                  pick(d);
                  show("dose");
                }}
              >
                <Check />
                {t("Mark taken")}
              </button>
            )}
            <button
              className="icon"
              aria-label={d.name + " details"}
              onClick={() => {
                pick(d);
                show("dose");
              }}
            >
              <Ellipsis />
            </button>
          </div>
        );
      })}
    </>
  );
  const refill = (all = false) => (
    <>
      {heading(
        "Refill reminders",
        all ? (
          <button onClick={() => window.print()}>
            <Printer />
          </button>
        ) : (
          arrow(1)
        ),
      )}
      {!low.length && empty("No refills due")}
      {low.map((m) => (
        <div className="strip" key={m.id}>
          {pill(m)}
          <div className="grow">
            <strong>{m.name}</strong>
            <small>{m.dose}</small>
          </div>
          <button
            disabled={!manage}
            className="badge warn"
            onClick={() => {
              editing(m);
              show("stock");
            }}
          >
            {m.left} {t("left")}
          </button>
        </div>
      ))}
    </>
  );
  const visitCards = (all = false) => (
    <>
      {!all && heading("Upcoming visits", arrow(4))}
      {!(all ? visits : upcoming).length && empty("No appointments")}
      {(all ? visits : upcoming.slice(0, 2)).map((v) => (
        <div className="strip" key={v.id}>
          <div className="datebox">
            {fmt(v.date, { month: "short" })}
            <b>{+v.date.slice(-2)}</b>
          </div>
          <div className="grow">
            <strong>{v.name}</strong>
            <small>{v.notes}</small>
            <small>
              {all ? v.date + " · " : ""}
              {clock(v.time)}{" "}
              {v.date + v.time < today + now.time ? " · Past" : ""}
            </small>
          </div>
          {all && manage && (
            <button
              aria-label="Remove appointment"
              onClick={() =>
                confirm("Remove appointment?") &&
                save({ type: "remove", group: "visits", id: v.id })
              }
            >
              <Trash2 />
            </button>
          )}
        </div>
      ))}
    </>
  );
  const team = (
    <>
      {heading("Care circle", page === 0 ? arrow(6) : undefined)}
      {s.team.map((p) => (
        <div className="strip" key={p.id}>
          <span className="avatar">{initials(p.name)}</span>
          <div className="grow">
            <strong>{p.name}</strong>
            <small>
              {p.mode === "view" ? t("View only") : t("Can manage")}
              {page === 6 ? " · " + stamp(p.until) : ""}
            </small>
          </div>
          {page === 6 && own && (
            <button
              className="danger"
              onClick={() =>
                confirm("Revoke access and invalidate pending codes?") &&
                run(async () => {
                  if (sample) set({ ...s, team: [] });
                  else {
                    await api({ cmd: "revoke", member: p.id });
                    await sync();
                  }
                })
              }
            >
              {t("Revoke")}
            </button>
          )}
        </div>
      ))}
      {!s.team.length && <p>{t("No active caregivers.")}</p>}
      {page === 6 && own && (
        <button className="soft" onClick={() => show("invite")}>
          <Plus />
          {t("Invite caregiver")}
        </button>
      )}
      {page === 6 && own && !sample && (
        <button
          className="text"
          onClick={() =>
            run(() => api({ cmd: "cancelInvites" }), "Invites cancelled")
          }
        >
          Cancel unused codes
        </button>
      )}
    </>
  );
  const openVisit = (
    <button className="primary" onClick={() => show("visit")}>
      <CalendarPlus />
      {t("New appointment")}
    </button>
  );
  const pageContent = [
    <div className="columns">
      <div className="stack">
        <section className="progress">
          <div
            className="ring"
            style={{
              background: "conic-gradient(white " + pct + "%, #ffffff38 0)",
            }}
          >
            <b>{pct}%</b>
          </div>
          <div className="grow">
            <div className="eyetitle">
              {day === today
                ? t("Daily progress")
                : fmt(day, { month: "long", day: "numeric" })}
            </div>
            <h2>
              {done} / {doses.length} {t("doses taken")}
            </h2>
            <div className="inline hint">
              <Clock3 />
              {doses.find(
                (d) => !["taken", "skipped"].includes(d.log?.status || ""),
              )
                ? (isTa ? "அடுத்த பதிவு · " : "Next check-in · ") +
                  clock(
                    doses.find(
                      (d) =>
                        !["taken", "skipped"].includes(d.log?.status || ""),
                    )!.time,
                  )
                : doses.length
                  ? isTa
                    ? "அனைத்தும் பதிவு செய்யப்பட்டது"
                    : "All check-ins recorded"
                  : t("No scheduled doses")}
            </div>
          </div>
          <div className="stripes" aria-hidden="true">
            {Array.from({ length: 19 }, (_, i) => (
              <i
                key={i}
                style={{ width: 350 + i * 12, height: 270 + i * 13 }}
              />
            ))}
          </div>
        </section>
        {card(timeline)}
      </div>
      <aside className="stack">
        {card(visitCards())}
        {card(refill())}
        {card(team)}
      </aside>
    </div>,
    <div className="columns">
      <div className="stack">
        {card(
          <>
            {heading(
              "Medications",
              <select
                aria-label="Status"
                value={filter}
                onChange={(e) => filterBy(e.target.value)}
              >
                {["All", "Active", "Paused"].map((x) => (
                  <option key={x} value={x}>
                    {t(x)}
                  </option>
                ))}
              </select>,
            )}
            {meds
              .filter(
                (m) => filter === "All" || (filter === "Paused") === m.paused,
              )
              .map((m) => (
                <div className="strip wrap" key={m.id}>
                  {pill(m)}
                  <div className="grow">
                    <strong>
                      {m.name} · {m.dose}
                    </strong>
                    <small>
                      {m.times.map(clock).join(" · ")}{" "}
                      {m.paused ? "· Paused" : ""}
                    </small>
                    <small>{m.notes}</small>
                    <small>
                      {m.start} – {m.end || "Ongoing"}
                    </small>
                  </div>
                  <button
                    className="soft"
                    disabled={!manage}
                    onClick={() => {
                      editing(m);
                      show("stock");
                    }}
                  >
                    {m.left} {t("left")}
                  </button>
                  {manage && (
                    <>
                      <button
                        aria-label={"Edit " + m.name}
                        onClick={() => editMed(m)}
                      >
                        <Pencil />
                      </button>
                      <button
                        aria-label={(m.paused ? "Resume " : "Pause ") + m.name}
                        onClick={() =>
                          confirm(
                            (m.paused ? "Resume " : "Pause ") +
                              m.name +
                              " in this schedule?",
                          ) &&
                          save({
                            type: "medicine",
                            id: m.id,
                            value: { ...m.versions.at(-1), paused: !m.paused },
                          })
                        }
                      >
                        {m.paused ? <Play /> : <Pause />}
                      </button>
                    </>
                  )}
                </div>
              ))}
            {!meds.length && empty("No scheduled doses")}
          </>,
        )}
      </div>
      <aside className="stack">
        {card(
          <>
            <div className="inline eyebrow">
              <ShoppingBag />
              {t("Shopping list")}
            </div>
            {refill(true)}
            <small>
              Estimates use recorded doses. Count remaining stock before
              refilling.
            </small>
          </>,
        )}
      </aside>
    </div>,
    <div className="stack">
      {card(
        <>
          {heading(
            fmt(currentMonth, { month: "long", year: "numeric" }),
            <div className="inline">
              <button
                aria-label="Previous month"
                onClick={() => monthSet(shift(currentMonth, -1))}
              >
                <ChevronLeft />
              </button>
              <button
                onClick={() => {
                  monthSet("");
                  choose("");
                }}
              >
                {t("Today")}
              </button>
              <button
                aria-label="Next month"
                onClick={() => monthSet(shift(currentMonth, 32))}
              >
                <ChevronRight />
              </button>
            </div>,
          )}
          <div className="month">
            {Array.from({ length: 7 }, (_, i) => (
              <small key={i}>
                {fmt(shift(first, i), { weekday: "short" })}
              </small>
            ))}
            {Array.from({ length: 42 }, (_, i) => {
              const date = shift(first, i),
                items = list(plan, date) as Dose[];
              return (
                <button
                  key={i}
                  className={
                    date === day
                      ? "chosen"
                      : date.slice(0, 7) !== currentMonth.slice(0, 7)
                        ? "muted"
                        : ""
                  }
                  onClick={() => {
                    choose(date);
                    monthSet(date);
                  }}
                >
                  {+date.slice(-2)}
                  {items.length > 0 && (
                    <small>
                      {items.filter((d) => d.log?.status === "taken").length}/
                      {items.length}
                    </small>
                  )}
                  {visits.some((v) => v.date === date) && <CalendarCheck />}
                </button>
              );
            })}
          </div>
        </>,
      )}
      {card(timeline)}
    </div>,
    <div className="stack">
      {card(
        <>
          <div className="row wrap">
            <h2>
              {t("History")} · {s.name}
            </h2>
            <select
              aria-label="Report period"
              value={period}
              onChange={(e) => periodSet(+e.target.value)}
            >
              <option value={7}>{t("Weekly")}</option>
              <option value={30}>{t("Monthly")} (30 days)</option>
            </select>
            <button className="soft" onClick={() => window.print()}>
              <Printer />
              {t("Print / Save PDF")}
            </button>
          </div>
          <p>
            {shift(today, 1 - period)} – {today} · {plan.zone}
          </p>
          <div className="metrics">
            {["taken", "skipped", "unconfirmed", "upcoming"].map((k) => (
              <div key={k}>
                <b>{rows.filter((d) => d.state === k).length}</b>
                {t(label[k])}
              </div>
            ))}
          </div>
          <h3>{t("Visit summary")}</h3>
          <p>{plan.notes}</p>
          {meds
            .filter(
              (m) =>
                !m.paused && m.start <= today && (!m.end || m.end >= today),
            )
            .map((m) => (
              <p key={m.id}>
                {m.name} · {m.dose} · {m.times.map(clock).join(", ")}
              </p>
            ))}
          <h3>{t("Dose history")}</h3>
          {rows.map((d) => (
            <div className="strip" key={d.key}>
              <div className="grow">
                <strong>
                  {d.log?.name || d.name} · {d.log?.dose || d.dose}
                </strong>
                <small>
                  {d.date} · {clock(d.time)}{" "}
                  {d.log && " · " + d.log.actor + " · " + stamp(d.log.at)}
                </small>
                <small>{d.log?.note}</small>
              </div>
              <span className={"badge " + d.state}>{t(label[d.state])}</span>
            </div>
          ))}
        </>,
      )}
      {card(
        <>
          {heading("Activity log")}
          {plan.audit.map((a, i) => (
            <p key={i}>
              {a.title}
              <small>
                {a.actor} · {stamp(a.at)}
              </small>
            </p>
          ))}
        </>,
      )}
    </div>,
    card(visitCards(true)),
    card(
      <>
        {heading("Prescriptions")}
        {!plan.files.length && empty("No prescriptions saved")}
        {plan.files.map((f) => (
          <div className="strip" key={f.id}>
            <FileText />
            <div className="grow">
              <strong>{f.name}</strong>
              <small>{f.date}</small>
            </div>
            <button
              onClick={() => {
                showFile(f);
                show("fileView");
              }}
            >
              <Eye />
              {t("View")}
            </button>
            {own && (
              <button
                aria-label="Delete file"
                onClick={() =>
                  confirm("Remove this prescription?") &&
                  save({ type: "remove", group: "files", id: f.id })
                }
              >
                <Trash2 />
              </button>
            )}
          </div>
        ))}
      </>,
    ),
    <div className="columns">
      {card(
        <>
          {team}
          <hr />
          <h3>{t("Shared with me")}</h3>
          {s.profiles
            .filter((p) => p.id !== user.id)
            .map((p) => (
              <button
                key={p.id}
                className="strip"
                onClick={() =>
                  run(async () => {
                    await sync(p.id);
                    nav(0);
                  }, "Profile switched")
                }
              >
                {p.name}
                <ArrowRight />
              </button>
            ))}
          <button className="outline" onClick={() => show("join")}>
            {t("Enter invitation code")}
          </button>
        </>,
      )}
      <aside className="stack">
        {card(
          <>
            {heading("Emergency contact")}
            <p>{plan.contact}</p>
            {plan.phone ? (
              <a className="primary" href={"tel:" + plan.phone}>
                <Phone />
                {plan.phone}
              </a>
            ) : (
              <small>No phone saved.</small>
            )}
            {own && (
              <button className="text" onClick={() => nav(7)}>
                {t("Edit profile")}
              </button>
            )}
          </>,
        )}
        {card(
          <>
            <h2>{t("My QR card")}</h2>
            <p>
              Choose what to share in person. Anyone who scans the code can read
              and keep the selected information.
            </p>
            <button className="soft" onClick={() => show("qr")}>
              {t("Create QR card")}
            </button>
          </>,
        )}
      </aside>
    </div>,
    <div className="columns">
      <div className="stack">
        {own &&
          card(
            <form
              onSubmit={form((f) =>
                save({
                  type: "profile",
                  value: {
                    contact: get(f, "contact"),
                    phone: get(f, "phone"),
                    zone: get(f, "zone"),
                    grace: +get(f, "grace"),
                    notes: get(f, "notes"),
                  },
                }),
              )}
            >
              {heading("Profile")}
              <label>
                {t("Time zone")}
                <select name="zone" defaultValue={plan.zone}>
                  {Array.from(
                    new Set([plan.zone, ...Intl.supportedValuesOf("timeZone")]),
                  ).map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
              <small>
                Changing the zone moves schedule and visit times to that local
                clock. Review timing changes with your clinician.
              </small>
              {input(
                "grace",
                "Alert family after (minutes)",
                plan.grace,
                "number",
              )}
              {input(
                "contact",
                "Emergency contact",
                plan.contact,
                "text",
                false,
              )}
              {input("phone", "Phone", plan.phone, "tel", false)}
              <label>
                {t("Notes")}
                <textarea
                  name="notes"
                  maxLength={800}
                  defaultValue={plan.notes}
                />
              </label>
              <button className="primary">{t("Save")}</button>
            </form>,
          )}
        {card(
          <>
            {heading("Notifications")}
            <p>
              Reminders are best effort. An unconfirmed check-in does not prove
              a dose was missed.
            </p>
            {switcher("Spoken reminders while open", sound, () => {
              if (!("speechSynthesis" in window))
                return say("Speech is unavailable");
              speak(!sound);
              if (!sound) {
                const msg = new SpeechSynthesisUtterance(
                  isTa ? "நினைவூட்டல் இயக்கப்பட்டது" : "Voice reminders enabled",
                );
                msg.lang = isTa ? "ta-IN" : "en-IN";
                speechSynthesis.speak(msg);
              }
            })}
            <button className="outline" onClick={() => show("prefs")}>
              {t("Delivery preferences")}
            </button>
          </>,
        )}
      </div>
      <aside className="stack">
        {card(
          <>
            {heading("Settings")}
            <label>
              {t("Language")}
              <select value={lang} onChange={(e) => language(e.target.value)}>
                <option value="en">English</option>
                <option value="ta">தமிழ்</option>
              </select>
            </label>
            {switcher("Dark mode", dark, () => theme(!dark))}
            {switcher("Large text", large, () => size(!large))}
            <button className="strip" onClick={() => show("travel")}>
              <Globe2 />
              {t("Travel mode")}
              <ChevronRight />
            </button>
          </>,
        )}
        {!sample &&
          own &&
          card(
            <>
              {heading("Offline access")}
              <p>
                Keep a copy of your schedule and pending logs in this browser,
                without attachments. Only use a private, protected device.
              </p>
              {switcher("Save on this device", device, () => {
                localStorage.mtDevice = String(!device);
                setDevice(!device);
              })}
            </>,
          )}
        {card(
          <>
            <h2>{t("Account")}</h2>
            <p>
              {user.name} · {user.role}
            </p>
            <button className="outline" onClick={() => show("logout")}>
              <LogOut />
              {sample ? "Leave demo" : t("Sign out")}
            </button>
          </>,
        )}
      </aside>
    </div>,
  ][page];
  const titles: Record<string, string> = {
    medicine: edit ? "Edit medication" : "Add medication",
    visit: "New appointment",
    file: "Add prescription",
    fileView: "Prescriptions",
    stock: "Stock",
    invite: "Invite caregiver",
    join: "Join care circle",
    dose: "Medication",
    qr: "My QR card",
    alerts: "Notifications",
    travel: "Travel mode",
    prefs: "Notifications",
    logout: sample ? "Exit demo" : "Sign out",
    profile: "Profile",
  };
  const modal = () => {
    if (open === "medicine")
      return (
        <form
          onSubmit={form((f) => {
            const days = f.getAll("days").map(Number);
            if (
              !days.length ||
              new Set(times).size !== times.length ||
              (get(f, "end") && get(f, "end") < get(f, "start")) ||
              +get(f, "units") < 1
            )
              return err(
                "Choose repeat days, distinct times, positive units and a valid date range.",
              );
            const photo = f.get("photo") as File;
            run(async () =>
              action({
                type: "medicine",
                id: edit?.id || uid(),
                value: {
                  ...defaults(today),
                  name: get(f, "name"),
                  dose: get(f, "dose"),
                  notes: get(f, "notes"),
                  times: [...times].sort(),
                  days,
                  start: get(f, "start"),
                  end: get(f, "end"),
                  color,
                  ...(!edit ? { stock: +get(f, "stock") } : {}),
                  units: +get(f, "units"),
                  low: +get(f, "low"),
                  photo: photo.size
                    ? await fileURL(photo)
                    : version?.photo || "",
                  paused: version?.paused || false,
                },
              }),
            );
          })}
        >
          {input("name", "Medication name", version?.name)}
          <div className="pair">
            {input("dose", "Dose", version?.dose)}
            {input("units", "Units per dose", version?.units ?? 1, "number")}
          </div>
          <label>
            {t("Instructions")}
            <textarea
              name="notes"
              maxLength={800}
              defaultValue={version?.notes}
            />
          </label>
          <div className="row">
            <strong>{t("Times")}</strong>
            <button
              type="button"
              className="text"
              disabled={times.length >= 12}
              onClick={() => timeSet([...times, ""])}
            >
              <Plus />
              {t("Time")}
            </button>
          </div>
          {times.map((v, i) => (
            <div className="row" key={i}>
              <input
                aria-label={"Time " + (i + 1)}
                type="time"
                value={v}
                required
                onChange={(e) =>
                  timeSet(times.map((t, j) => (i === j ? e.target.value : t)))
                }
              />
              {times.length > 1 && (
                <button
                  type="button"
                  onClick={() => timeSet(times.filter((_, j) => j !== i))}
                >
                  <X />
                </button>
              )}
            </div>
          ))}
          <strong>{t("Repeat on")}</strong>
          <div className="days">
            {[1, 2, 3, 4, 5, 6, 0].map((n, i) => (
              <label key={n}>
                <input
                  type="checkbox"
                  name="days"
                  value={n}
                  defaultChecked={!version || version.days.includes(n)}
                />
                {fmt(shift(weekStart, i), { weekday: "short" })}
              </label>
            ))}
          </div>
          <div className="pair">
            {input("start", "Start date", version?.start || today, "date")}
            {input("end", "End date", version?.end, "date", false)}
          </div>
          <div className="pair">
            {!edit && input("stock", "Stock", 0, "number")}
            {input("low", "Refill at", version?.low ?? 7, "number")}
          </div>
          <div className="inline">
            {colors.map((c) => (
              <button
                type="button"
                className={"dot " + c}
                key={c}
                aria-label={c}
                aria-pressed={color === c}
                onClick={() => paint(c)}
              >
                {color === c && <Check />}
              </button>
            ))}
          </div>
          <label>
            {t("Photo")}
            <input
              name="photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
            />
          </label>
          <small>
            Use the instructions on your prescription. Schedule edits apply from
            today. Use pause to stop future reminders.
          </small>
          {submit()}
        </form>
      );
    if (open === "stock" && edit)
      return (
        <form
          onSubmit={form((f) =>
            save({ type: "stock", id: edit.id, stock: +get(f, "stock") }),
          )}
        >
          {input(
            "stock",
            "Stock",
            Math.max(0, remaining(edit, plan)),
            "number",
          )}
          <small>Enter the current count after checking the supply.</small>
          {submit()}
        </form>
      );
    if (open === "dose" && selected) {
      const d = selected;
      return (
        <div className="stack">
          <div className="strip">
            {pill(d)}
            <div>
              <h2>{d.name}</h2>
              <p>
                {d.dose} · {clock(d.time)} · {day}
              </p>
            </div>
          </div>
          <p>{d.notes}</p>
          {d.photo && <img className="photo" src={d.photo} alt={d.name} />}
          <p>
            {t(label[status(d, day, now, plan.grace)])}{" "}
            {d.log && " · " + stamp(d.log.at) + " · " + d.log.actor}
          </p>
          {d.log?.note && <p>{d.log.note}</p>}
          {manage &&
            day <= today &&
            (d.log && d.log.status !== "snooze" ? (
              <button className="outline" onClick={() => log(d, "undo")}>
                {t("Undo")}
              </button>
            ) : (
              <>
                <small>
                  Log a dose only if it was actually taken. If you are unsure,
                  check with your healthcare professional.
                </small>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => log(d, "taken")}
                >
                  <Check />
                  {t("Mark taken")}
                </button>
                {day === today && d.time <= now.time && (
                  <button className="soft" onClick={() => log(d, "snooze")}>
                    <AlarmClock />
                    {t("Snooze 10 min")}
                  </button>
                )}
                <form onSubmit={form((f) => log(d, "skipped", get(f, "note")))}>
                  {input(
                    "note",
                    "Reason for skipping (optional)",
                    "",
                    "text",
                    false,
                  )}
                  <button className="outline">{t("Skip")}</button>
                </form>
              </>
            ))}
        </div>
      );
    }
    if (open === "visit")
      return (
        <form
          onSubmit={form((f) =>
            save({
              type: "visit",
              value: {
                id: uid(),
                name: get(f, "name"),
                date: get(f, "date"),
                time: get(f, "time"),
                notes: get(f, "notes"),
              },
            }),
          )}
        >
          {input("name", "Name")}
          <div className="pair">
            {input("date", "Date", today, "date")}
            {input("time", "Time", "10:30", "time")}
          </div>
          {input("notes", "Notes", "", "text", false)}
          {submit()}
        </form>
      );
    if (open === "file")
      return (
        <form
          onSubmit={form((f) => {
            if (!file) return err("Choose a file");
            save({
              type: "file",
              value: {
                id: uid(),
                name: get(f, "name"),
                date: get(f, "date"),
                file,
                notes: ocr,
              },
            });
          })}
        >
          {input("name", "Name")}
          {input("date", "Date", today, "date")}
          <label>
            PDF or image · 1.6 MB max
            <input
              type="file"
              required
              disabled={busy}
              accept="image/png,image/jpeg,image/webp,application/pdf"
              onChange={async (e) => {
                setFile("");
                setOcr("");
                try {
                  const f = e.target.files?.[0];
                  if (f) setFile(await fileURL(f));
                } catch (e) {
                  err(message(e));
                }
              }}
            />
          </label>
          {file.startsWith("data:image/") && (
            <>
              <img className="photo" src={file} alt="Prescription preview" />
              <button
                className="soft"
                type="button"
                disabled={busy}
                onClick={() =>
                  run(
                    async () => {
                      const { createWorker } = await import("tesseract.js");
                      const worker = await createWorker(
                        isTa ? "tam+eng" : "eng",
                        1,
                        {
                          workerPath: "/ocr/worker.min.js",
                          corePath: "/ocr/tesseract-core-lstm.wasm.js",
                          langPath: location.origin + "/ocr",
                          workerBlobURL: false,
                        },
                      );
                      try {
                        setOcr(
                          (await worker.recognize(file)).data.text.slice(
                            0,
                            10000,
                          ),
                        );
                      } finally {
                        await worker.terminate();
                      }
                    },
                    "Review recognized text",
                    false,
                  )
                }
              >
                {busy ? "Reading…" : "Extract text locally"}
              </button>
            </>
          )}
          <label>
            {t("Notes")}
            <textarea
              maxLength={10000}
              value={ocr}
              onChange={(e) => setOcr(e.target.value)}
            />
          </label>
          <small>
            Check the original document. OCR may misread medicine names and
            amounts. Extracted text never creates a schedule.
          </small>
          {submit()}
        </form>
      );
    if (open === "fileView" && draftFile)
      return (
        <>
          <h3>{draftFile.name}</h3>
          {draftFile.file.startsWith("data:image") && (
            <img className="photo" src={draftFile.file} alt={draftFile.name} />
          )}
          <p>{draftFile.notes}</p>
          <a
            className="primary"
            download={
              "prescription." + draftFile.file.split(";")[0].split("/")[1]
            }
            href={draftFile.file}
          >
            <Download />
            {t("Download")}
          </a>
        </>
      );
    if (open === "alerts")
      return (
        <>
          {!alerts.length && !low.length && empty("No alerts")}
          {alerts.map((d) => (
            <button
              className="strip full"
              key={d.key}
              onClick={() => {
                nav(0);
                choose(d.date);
                pick(d);
                show("dose");
              }}
            >
              <Clock3 />
              <div>
                {d.name} · {clock(d.time)}
                <small>
                  {d.date} · {t(label[d.state])}
                </small>
              </div>
            </button>
          ))}
          {low.length > 0 && refill()}
          <button className="text" onClick={() => show("prefs")}>
            {t("Delivery preferences")}
          </button>
        </>
      );
    if (open === "profile")
      return (
        <div className="stack">
          {s.profiles.map((p) => (
            <button
              key={p.id}
              className="strip"
              onClick={() =>
                run(async () => {
                  if (!sample) await sync(p.id);
                  nav(0);
                }, "Profile switched")
              }
            >
              <span className="avatar">{initials(p.name)}</span>
              {p.name}
              {s.id === p.id && <Check />}
            </button>
          ))}
          <button className="outline" onClick={() => show("join")}>
            {t("Enter invitation code")}
          </button>
          <button onClick={() => show("logout")}>
            {sample ? "Exit demo" : t("Sign out")}
          </button>
        </div>
      );
    if (open === "logout")
      return (
        <div className="stack">
          <p>
            {sample
              ? "Demo edits will reset."
              : "This clears cached information and any pending offline edits on this device. Sync first to keep those changes."}
          </p>
          <button
            className="primary"
            onClick={() =>
              run(async () => {
                if (!sample) {
                  await api({ cmd: "logout" });
                  localStorage.removeItem("mtCache");
                  localStorage.removeItem("mtQueue");
                  localStorage.removeItem("mtDevice");
                  setDevice(false);
                }
                speak(false);
                notices.current.clear();
                if (preview) enter(demo(), true);
                else set(null);
              }, "Done")
            }
          >
            {sample ? "Reset demo" : t("Sign out")}
          </button>
        </div>
      );
    if (open === "invite" || open === "join") {
      if (sample)
        return (
          <p>
            This private demo uses example profiles. Sign in on the
            server-backed website to connect two real accounts.
          </p>
        );
      if (code)
        return (
          <>
            <p>Send privately. This single-use code expires in one hour.</p>
            <img className="qr" src={qr} alt="Caregiver invitation" />
            <code>{code}</code>
            <button
              className="outline"
              onClick={() =>
                run(() => navigator.clipboard.writeText(code), "Copied", false)
              }
            >
              Copy code
            </button>
          </>
        );
      if (open === "join")
        return (
          <form
            onSubmit={form((f) =>
              run(async () => {
                const result = await api({ cmd: "join", code: get(f, "code") });
                await sync(result.id);
                nav(0);
              }, "Connected"),
            )}
          >
            {input("code", "Invitation code")}
            {submit("Connect")}
          </form>
        );
      return (
        <form
          onSubmit={form((f) =>
            run(
              async () => {
                const { toDataURL } = await import("qrcode");
                const result = await api({
                  cmd: "invite",
                  mode: get(f, "mode"),
                  days: +get(f, "days"),
                });
                setQr(await toDataURL(result.code));
                codeSet(result.code);
              },
              "Invitation created",
              false,
            ),
          )}
        >
          <p>
            Anyone with the code can view your schedule, history, contact
            details, prescriptions and care circle. Share only with a trusted
            person.
          </p>
          <label>
            Permission
            <select name="mode">
              <option value="view">View only</option>
              <option value="manage">
                Manage medications, logs and appointments
              </option>
            </select>
          </label>
          {input("days", "Access length in days (1–365)", 7, "number")}
          {submit("Create invitation")}
        </form>
      );
    }
    if (open === "qr")
      return (
        <form
          onSubmit={form((f) =>
            run(
              async () => {
                const { toDataURL } = await import("qrcode");
                const info = [
                  profile.name,
                  f.has("phone") ? plan.contact + " " + plan.phone : "",
                  f.has("notes") ? plan.notes : "",
                  f.has("meds")
                    ? meds
                        .filter((x) => !x.paused)
                        .map((x) => x.name + " " + x.dose)
                        .join(", ")
                    : "",
                ]
                  .filter(Boolean)
                  .join("\n");
                setQr(await toDataURL(info, { width: 320 }));
              },
              "QR generated",
              false,
            ),
          )}
        >
          <p>
            Includes {profile.name}. Select additional fields to share. This
            code is readable offline and cannot be revoked.
          </p>
          {["phone", "notes", "meds"].map((n, i) => (
            <label className="inline" key={n}>
              <input type="checkbox" name={n} onChange={() => setQr("")} />
              {t(["Emergency contact", "Notes", "Medications"][i])}
            </label>
          ))}
          {qr && (
            <img className="qr" src={qr} alt="Selected health information QR" />
          )}
          {submit("Generate QR")}
        </form>
      );
    if (open === "travel")
      return (
        <>
          <label>
            {t("Target time zone")}
            <select value={dest} onChange={(e) => setDest(e.target.value)}>
              {Array.from(
                new Set([dest, ...Intl.supportedValuesOf("timeZone")]),
              ).map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <p>Schedule timezone · {plan.zone}</p>
          <p>
            Device timezone · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </p>
          <small>
            Times remain in the schedule zone while traveling. Review changes
            before updating your profile.
          </small>
          {doses.map((d) => {
            const target = Date.parse(day + "T" + d.time + "Z");
            let ts = target;
            for (let i = 0; i < 3; i++) {
              const parts = local(plan.zone, new Date(ts));
              ts += target - Date.parse(parts.date + "T" + parts.time + "Z");
            }
            const result = local(dest, new Date(ts));
            const matches = [ts - 3600000, ts, ts + 3600000].filter((n) => {
              const p = local(plan.zone, new Date(n));
              return p.time === d.time && p.date === day;
            });
            return (
              <p key={d.key}>
                {d.name} · {clock(d.time)} →{" "}
                {matches.length === 1
                  ? result.date + " " + clock(result.time)
                  : "Clock change — verify local time"}
              </p>
            );
          })}
        </>
      );
    if (open === "prefs")
      return (
        <form
          onSubmit={form((f) =>
            run(async () => {
              if (sample)
                throw Error("Delivery requires the server-backed website.");
              let push = null;
              if (f.has("push")) {
                if (
                  !("serviceWorker" in navigator) ||
                  !("PushManager" in window)
                )
                  throw Error("Browser push unavailable");
                if ((await Notification.requestPermission()) !== "granted")
                  throw Error("Notifications disabled");
                const reg = await navigator.serviceWorker.ready;
                push = (
                  (await reg.pushManager.getSubscription()) ||
                  (await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: s.channels.push,
                  }))
                ).toJSON();
              }
              await api({
                cmd: "prefs",
                value: {
                  email: f.has("email"),
                  digest: f.has("digest"),
                  whatsapp: f.has("whatsapp"),
                  number: get(f, "number"),
                  push,
                },
              });
              await sync();
            }, "Preferences saved"),
          )}
        >
          <p>
            Get reminders for your own plan and alerts for unconfirmed family
            check-ins. Weekly email includes dose counts.
          </p>
          {(["push", "email", "digest", "whatsapp"] as const).map((n, i) => {
            const enabled =
              !!s.channels[n === "email" || n === "digest" ? "mail" : n];
            return (
              <label className="inline" key={n}>
                <input
                  type="checkbox"
                  disabled={!enabled}
                  name={n}
                  defaultChecked={!!s.prefs[n]}
                />
                {["Browser push", "Email", "Weekly digest", "WhatsApp"][i]}{" "}
                {!enabled && "· Not configured"}
              </label>
            );
          })}
          {s.channels.whatsapp &&
            input(
              "number",
              "My WhatsApp number (+country code)",
              s.prefs.number || "",
              "tel",
              false,
            )}
          {sample ? (
            <small>Demo only. No messages will be sent.</small>
          ) : (
            submit()
          )}
        </form>
      );
  };
  return (
    <div className="shell">
      {menu && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => menuSet(false)}
        />
      )}
      <nav className={menu ? "open" : ""}>
        <Brand />
        <div className="navgroup">
          {pages.map((name, i) => {
            const Icon = icons[i];
            return (
              <div key={name}>
                {[0, 4, 7].includes(i) && (
                  <div className="navlabel">
                    {isTa
                      ? ["முதன்மை", "பராமரிப்பு", "விருப்பங்கள்"][
                          i === 0 ? 0 : i === 4 ? 1 : 2
                        ]
                      : i === 0
                        ? "Workspace"
                        : i === 4
                          ? "Care management"
                          : "Preferences"}
                  </div>
                )}
                <button
                  className={page === i ? "active" : ""}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => nav(i)}
                >
                  <Icon />
                  {t(name)}
                </button>
              </div>
            );
          })}
        </div>
        <div className="bottom">
          {plan.phone && (
            <a href={"tel:" + plan.phone}>
              <Phone />
              {t("Emergency contact")}
            </a>
          )}
          <button onClick={() => show("profile")} className="profile">
            <span className="avatar">{initials(s.name)}</span>
            <span className="grow">
              {s.name}
              <small>
                {sample
                  ? t("Demo mode")
                  : own
                    ? t(user.role === "caregiver" ? "Caregiver" : "Patient")
                    : t("Caregiver")}
              </small>
            </span>
            <ChevronDown />
          </button>
        </div>
      </nav>
      <main>
        <header>
          <div className="inline">
            <button
              className="icon mobile"
              onClick={() => menuSet(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <b>{t(pages[page])}</b>
          </div>
          <div className="inline">
            {sample && (
              <button className="demo" onClick={() => show("logout")}>
                {t("Demo mode")}
              </button>
            )}
            <button
              className="icon lang"
              onClick={() => language(isTa ? "en" : "ta")}
            >
              {isTa ? "EN" : "தமிழ்"}
            </button>
            <button
              className="icon theme"
              aria-label="Theme"
              onClick={() => theme(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="icon bell"
              aria-label="Notifications"
              onClick={() => show("alerts")}
            >
              <Bell />
              {(alerts.length > 0 || low.length > 0) && <i />}
            </button>
            <button
              className="avatar"
              onClick={() => show("profile")}
              aria-label="Profile"
            >
              {initials(s.name)}
            </button>
          </div>
        </header>
        <div className="content">
          {offline && (
            <p className="banner">
              Offline ·{" "}
              {device
                ? "Pending check-ins sync on reconnect"
                : "Reconnect to save"}
            </p>
          )}
          {error && !open && (
            <div className="banner" role="alert">
              {error}
              <button
                onClick={() =>
                  run(async () => {
                    await sync();
                    tock(Date.now());
                  }, "Refreshed")
                }
              >
                <RefreshCw />
                Refresh
              </button>
              {localStorage.mtQueue && (
                <button
                  onClick={() => {
                    if (confirm("Discard unsynced entries?")) {
                      localStorage.removeItem("mtQueue");
                      tock(Date.now());
                    }
                  }}
                >
                  Discard pending
                </button>
              )}
            </div>
          )}
          <div className="row heading">
            <div>
              <h1>{title}</h1>
              <p>
                {fmt(today, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                {!own && " · " + s.name + " · " + mode}
              </p>
            </div>
            {manage && (page === 0 || page === 1) && add}
            {manage && page === 4 && openVisit}
            {own && page === 5 && (
              <button className="primary" onClick={() => show("file")}>
                <Plus />
                {t("Add prescription")}
              </button>
            )}
          </div>
          {pageContent}
          <footer>
            {plan.zone} ·{" "}
            {sample
              ? "Fictional data · Demo changes reset on reload"
              : own
                ? "Personal schedule"
                : "Shared with permission"}
          </footer>
        </div>
      </main>
      {open && (
        <Modal key={open} title={t(titles[open])} close={() => show("")}>
          {modal()}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
      {toast && !open && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
if (!preview && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Offline features unavailable"));
createRoot(document.getElementById("root")!).render(<App />);
