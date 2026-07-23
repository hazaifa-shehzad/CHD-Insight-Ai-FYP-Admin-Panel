export type DateInput = Date | string | number | null | undefined;

function toValidDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: DateInput,
  options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "2-digit",
  },
  locale = "en-US",
): string {
  const date = toValidDate(value);
  return date ? new Intl.DateTimeFormat(locale, options).format(date) : "—";
}

export function formatDateTime(
  value: DateInput,
  locale = "en-US",
): string {
  return formatDate(
    value,
    {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    },
    locale,
  );
}

export function formatRelativeTime(
  value: DateInput,
  now = new Date(),
  locale = "en-US",
): string {
  const date = toValidDate(value);
  if (!date) {
    return "—";
  }

  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  const absoluteSeconds = Math.abs(seconds);

  const units: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
    ["second", 1],
  ];

  const [unit, unitSeconds] =
    units.find(([, duration]) => absoluteSeconds >= duration) ??
    units[units.length - 1]!;

  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
    Math.round(seconds / unitSeconds),
    unit,
  );
}
