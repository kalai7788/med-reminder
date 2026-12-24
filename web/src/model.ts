import { blank, local, shift, list, apply } from "./core";
export type Entry = {
  status: string;
  until: number;
  at: number;
  actor: string;
  note: string;
  name: string;
  dose: string;
  units: number;
};
export type Version = {
  from: string;
  name: string;
  dose: string;
  notes: string;
  times: string[];
  days: number[];
  start: string;
  end: string;
  units: number;
  low: number;
  paused: boolean;
  color: string;
  photo: string;
};
export type Medicine = {
  id: string;
  versions: Version[];
  stock: number;
  counted: number;
};
export type Dose = Version & {
  key: string;
  id: string;
  time: string;
  log?: Entry;
};
export type Attachment = {
  id: string;
  name: string;
  date: string;
  notes: string;
  file: string;
};
export type Plan = {
  zone: string;
  meds: Medicine[];
  logs: Record<string, Entry>;
  visits: {
    id: string;
    name: string;
    date: string;
    time: string;
    notes: string;
  }[];
  files: Attachment[];
  phone: string;
  contact: string;
  notes: string;
  grace: number;
  audit: { title: string; at: number; actor: string }[];
};
export type Person = { name: string; id: string };
export type State = {
  id: string;
  user: Person & { role: string };
  name: string;
  plan: Plan;
  profiles: Person[];
  team: (Person & { mode: string; until: number })[];
  channels: { mail: boolean; whatsapp: boolean; push: string };
  mode: string;
  rev: number;
  prefs: {
    email?: boolean;
    whatsapp?: boolean;
    digest?: boolean;
    number?: string;
    push?: PushSubscriptionJSON | null;
  };
};
export type Action = { type: string; [k: string]: unknown };
export const uid = () => crypto.randomUUID();
export const preview = import.meta.env.VITE_DEMO === "1";
export const colors = ["purple", "orange", "blue", "green", "pink"];
export const defaults = (start: string): Version => ({
  start,
  from: start,
  end: "",
  name: "",
  dose: "",
  times: ["08:00"],
  notes: "",
  units: 1,
  low: 7,
  days: [0, 1, 2, 3, 4, 5, 6],
  color: "purple",
  photo: "",
  paused: false,
});
export const clock = (time: string) =>
  String(+time.slice(0, 2) % 12 || 12) +
  time.slice(2) +
  " " +
  (+time.slice(0, 2) < 12 ? "AM" : "PM");
export function demo(): State {
  const plan: Plan = blank(Intl.DateTimeFormat().resolvedOptions().timeZone),
    today = local(plan.zone).date;
  const me = { name: "Ananya Kumar", id: "sample" };
  const start = shift(today, -14);
  [
    ["Metformin", "500 mg", "08:00", "After breakfast", 34],
    ["Vitamin D3", "1,000 IU", "09:00", "With breakfast", 19],
    ["Amlodipine", "5 mg", "13:00", "With water", 30],
    ["Omega-3", "1,000 mg", "18:00", "With dinner", 5],
    ["Atorvastatin", "10 mg", "21:00", "Evening", 25],
  ].forEach(([name, dose, time, notes, stock], i) =>
    plan.meds.push({
      id: uid(),
      stock: +stock,
      counted: Date.now(),
      versions: [
        {
          ...defaults(start),
          name: String(name),
          dose: String(dose),
          notes: String(notes),
          times: [String(time)],
          color: colors[i],
        },
      ],
    }),
  );
  for (let i = 13; i >= 0; i--) {
    const date = shift(today, -i);
    list(plan, date).forEach((d: Dose, j: number) => {
      if (i > 0 || j < 2)
        apply(
          plan,
          {
            type: "log",
            status: i % 4 === 1 && j === 4 ? "skipped" : "taken",
            key: d.key,
            previous: 0,
            note: "",
          },
          me.name,
          Date.parse(date + "T" + d.time),
        );
    });
  }
  plan.visits = [
    {
      id: uid(),
      name: "Dr. Meera Rajan",
      date: shift(today, 3),
      time: "10:30",
      notes: "General checkup",
    },
    {
      id: uid(),
      name: "Dr. Ravi Kumar",
      date: shift(today, 10),
      time: "15:30",
      notes: "Follow-up",
    },
  ];
  return {
    id: me.id,
    name: me.name,
    user: { ...me, role: "patient" },
    profiles: [me],
    team: [
      {
        id: "demo",
        name: "Arun Kumar",
        mode: "view",
        until: Date.now() + 604800000,
      },
    ],
    plan,
    rev: 0,
    mode: "owner",
    channels: { mail: false, whatsapp: false, push: "" },
    prefs: {},
  };
}
export async function api(body: Action | Record<string, unknown>) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-MediTrack": "1" },
    body: JSON.stringify(body),
  });
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("Server unavailable");
  const data = await res.json();
  if (!res.ok)
    throw Object.assign(Error(data.error || "Please retry"), {
      code: res.status,
    });
  return data;
}
export function fileURL(f: File): Promise<string> {
  if (
    !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
      f.type,
    ) ||
    f.size > 1600000
  )
    throw Error("Select a JPG, PNG, WebP or PDF below 1.6 MB");
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(Error("File unavailable"));
    r.readAsDataURL(f);
  });
}
