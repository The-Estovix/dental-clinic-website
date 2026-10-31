const stamp = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

const day = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** When a request arrived, in the clinic's time zone. */
export const formatReceived = (iso: string) => stamp.format(new Date(iso));

/** A YYYY-MM-DD date column as text; the date has no time zone, so format it as UTC. */
export const formatDay = (date: string) =>
  day.format(new Date(`${date}T00:00:00Z`));
