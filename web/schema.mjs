import { z } from "zod";
const id = z.string().uuid(),
  name = z.string().trim().min(1).max(100),
  short = z.string().max(800),
  day = z.iso.date(),
  time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  count = z.number().int().min(0).max(99999);
const image = z
  .string()
  .max(2200000)
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/);
export const account = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(10).max(128),
});
export const role = z.enum(["patient", "caregiver", "both"]);
export const change = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("medicine"),
    id,
    value: z
      .object({
        name,
        dose: name,
        notes: short,
        times: z
          .array(time)
          .min(1)
          .max(12)
          .refine((x) => new Set(x).size === x.length),
        days: z.array(z.number().int().min(0).max(6)).min(1).max(7),
        start: day,
        end: z.union([day, z.literal("")]),
        stock: count.optional(),
        units: z.number().int().positive().max(500),
        low: count,
        photo: z.union([image, z.literal("")]),
        paused: z.boolean(),
        color: z.enum(["purple", "blue", "orange", "pink", "green"]),
      })
      .refine((v) => !v.end || v.end >= v.start),
  }),
  z.object({
    type: z.literal("visit"),
    value: z.object({ id, name, date: day, time, notes: short }),
  }),
  z.object({
    type: z.literal("file"),
    value: z.object({
      id,
      name,
      date: day,
      notes: z.string().max(10000),
      file: z.union([
        image,
        z
          .string()
          .max(2200000)
          .regex(/^data:application\/pdf;base64,[A-Za-z0-9+/=]+$/),
      ]),
    }),
  }),
  z.object({
    type: z.literal("remove"),
    group: z.enum(["visits", "files"]),
    id,
  }),
  z.object({ type: z.literal("stock"), id, stock: count }),
  z.object({
    type: z.literal("log"),
    key: z
      .string()
      .max(80)
      .regex(/^\d{4}-\d\d-\d\d\|[a-f0-9-]{36}\|\d\d:\d\d$/),
    status: z.enum(["taken", "skipped", "snooze", "undo"]),
    previous: z.number().int().nonnegative(),
    note: short,
  }),
  z.object({
    type: z.literal("profile"),
    value: z.object({
      zone: z
        .string()
        .max(80)
        .refine((s) => {
          try {
            new Intl.DateTimeFormat("en", { timeZone: s });
            return true;
          } catch {
            return false;
          }
        }),
      contact: short,
      phone: z.string().regex(/^[+0-9 ()-]{0,25}$/),
      notes: short,
      grace: z.number().int().min(5).max(360),
    }),
  }),
]);
export const preferences = z.object({
  email: z.boolean(),
  digest: z.boolean(),
  whatsapp: z.boolean(),
  number: z.string().regex(/^(\+[1-9]\d{7,14})?$/),
  push: z
    .object({
      endpoint: z
        .string()
        .url()
        .max(3000)
        .refine((u) => {
          const x = new URL(u);
          return (
            x.protocol === "https:" &&
            !x.port &&
            !x.username &&
            !x.password &&
            /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)?push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/.test(
              x.hostname,
            )
          );
        }),
      keys: z.object({ p256dh: name, auth: name }),
    })
    .nullable(),
});
