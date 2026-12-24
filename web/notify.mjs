import { list, local, minutes, shift, status } from "./src/core.js";
import nodemailer from "nodemailer";
import * as webpush from "web-push";
const env = process.env;
export const channels = {
  mail: !!(env.SMTP_URL && env.MAIL_FROM),
  push:
    env.VAPID_PUBLIC && env.VAPID_PRIVATE && env.VAPID_CONTACT
      ? env.VAPID_PUBLIC
      : "",
  whatsapp: !!(env.WA_URL && env.WA_TOKEN && env.WA_TEMPLATE),
};
export function reminders(plan, now, owner) {
  const out = [];
  for (const date of [shift(now.date, -1), now.date]) {
    for (const item of list(plan, date)) {
      const late =
        minutes(now.time) - minutes(item.time) + (date === now.date ? 0 : 1440);
      const state = status(item, date, now, plan.grace);
      if (["taken", "skipped", "snooze"].includes(state) || late < 0) continue;
      const delay = owner ? 0 : plan.grace;
      const snoozed = item.log?.status === "snooze";
      if (
        late >= delay &&
        (late < delay + 15 || (snoozed && Date.now() - item.log.until < 900000))
      ) {
        out.push({
          key: item.key + ":" + (item.log?.until || 0),
          body: owner
            ? "A schedule check-in is due. Open MediTrack."
            : "A family check-in is unconfirmed. Open MediTrack.",
        });
      }
    }
  }
  for (const v of plan.visits)
    if (
      owner &&
      v.date === now.date &&
      minutes(v.time) - minutes(now.time) <= 30 &&
      minutes(v.time) >= 0 + minutes(now.time)
    )
      out.push({
        key: v.id,
        body: "An appointment is coming up. Open MediTrack.",
      });
  return out;
}
export async function deliver(person, event, channel) {
  const prefs = JSON.parse(person.prefs);
  if (channel === "email")
    await nodemailer
      .createTransport(env.SMTP_URL)
      .sendMail({
        from: env.MAIL_FROM,
        to: person.email,
        subject: "MediTrack update",
        text: event.body,
      });
  if (channel === "push")
    await webpush.sendNotification(prefs.push, event.body, {
      TTL: 900,
      vapidDetails: {
        subject: env.VAPID_CONTACT,
        publicKey: channels.push,
        privateKey: env.VAPID_PRIVATE,
      },
    });
  if (channel === "whatsapp") {
    const response = await fetch(env.WA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + env.WA_TOKEN,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: prefs.number.slice(1),
        type: "template",
        template: {
          name: env.WA_TEMPLATE,
          language: { code: env.WA_LANGUAGE || "en_US" },
        },
      }),
    });
    if (!response.ok) throw Error("Delivery rejected");
  }
}
