export function local(zone, at = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  return {
    date: parts.year + "-" + parts.month + "-" + parts.day,
    time: parts.hour + ":" + parts.minute,
  };
}
export function shift(date, n) {
  const d = new Date(date + "T12:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export function blank(zone = "Asia/Kolkata") {
  return {
    zone,
    meds: [],
    logs: {},
    visits: [],
    files: [],
    phone: "",
    contact: "",
    notes: "",
    audit: [],
    grace: 30,
  };
}
export function list(plan, date) {
  return plan.meds
    .flatMap((m) => {
      const v = m.versions.findLast((x) => x.from <= date);
      if (
        !v ||
        v.paused ||
        date < v.start ||
        (v.end && date > v.end) ||
        !v.days.includes(new Date(date + "T12:00Z").getUTCDay())
      )
        return [];
      return v.times.map((time) => {
        const key = [date, m.id, time].join("|");
        return { ...v, time, key, id: m.id, log: plan.logs[key] };
      });
    })
    .sort((a, b) => a.time.localeCompare(b.time));
}
// Keep recorded check-ins visible after same-day schedule edits.
export function history(plan, date) {
  const items = list(plan, date);
  for (const [key, log] of Object.entries(plan.logs)) {
    if (
      !key.startsWith(date + "|") ||
      items.some((d) => d.key === key) ||
      log.status === "snooze"
    )
      continue;
    items.push({
      key,
      name: log.name,
      dose: log.dose,
      time: key.split("|")[2],
      log,
    });
  }
  return items.sort((a, b) => a.time.localeCompare(b.time));
}
export function status(item, date, now, grace) {
  if (item.log?.status === "snooze" && item.log.until > Date.now())
    return "snooze";
  if (item.log?.status && item.log.status !== "snooze") return item.log.status;
  if (
    date < now.date ||
    (date === now.date && minutes(now.time) - minutes(item.time) >= grace)
  )
    return "unconfirmed";
  if (date === now.date && item.time <= now.time) return "due";
  return "upcoming";
}
export function remaining(m, plan) {
  return (
    m.stock -
    Object.entries(plan.logs).reduce(
      (n, [key, l]) =>
        n +
        (key.split("|")[1] === m.id && l.status === "taken" && l.at > m.counted
          ? l.units
          : 0),
      0,
    )
  );
}
export function apply(plan, a, actor, stamp = Date.now()) {
  const now = local(plan.zone, new Date(stamp));
  let title = a.type;
  const m = plan.meds.find((x) => x.id === a.id);
  if (a.type === "medicine") {
    const { stock, ...v } = a.value;
    v.from = now.date;
    if (m) {
      const current = m.versions.at(-1);
      if (v.start > now.date && current.start <= now.date && !v.paused)
        v.from = v.start;
      m.versions = m.versions.filter((x) => x.from < v.from).concat(v);
      if (stock !== undefined) {
        m.stock = stock;
        m.counted = stamp;
      }
    } else {
      plan.meds.push({
        id: a.id,
        versions: [v],
        stock: stock ?? 0,
        counted: stamp,
      });
    }
    title = (m ? "Updated " : "Added ") + v.name;
  } else if (a.type === "stock") {
    if (!m) throw Error("Unknown medicine");
    m.stock = a.stock;
    m.counted = stamp;
    title = "Stock counted · " + m.versions.at(-1).name;
  } else if (a.type === "log") {
    const [date] = a.key.split("|");
    const item = list(plan, date).find((x) => x.key === a.key);
    if (!item || date > now.date || date < shift(now.date, -90))
      throw Error("Check the selected date and schedule");
    if ((item.log?.at ?? 0) !== a.previous)
      throw Error("Record changed. Refresh before editing.");
    if (a.status === "undo") delete plan.logs[a.key];
    else
      plan.logs[a.key] = {
        status: a.status,
        at: stamp,
        until: stamp + 600000,
        units: item.units,
        name: item.name,
        dose: item.dose,
        actor,
        note: a.note,
      };
    title = item.name + " · " + date + " " + item.time + " · " + a.status;
  } else if (a.type === "visit") {
    plan.visits.push(a.value);
    title = "Appointment added";
  } else if (a.type === "file") {
    plan.files.push(a.value);
    title = "Prescription saved";
  } else if (a.type === "remove") {
    plan[a.group] = plan[a.group].filter((x) => x.id !== a.id);
    title = "Removed from " + a.group;
  } else if (a.type === "profile") {
    Object.assign(plan, a.value);
    title = "Profile updated";
  } else throw Error("Unknown change");
  plan.audit.unshift({ actor, at: stamp, title });
  plan.audit = plan.audit.slice(0, 300);
  return plan;
}
