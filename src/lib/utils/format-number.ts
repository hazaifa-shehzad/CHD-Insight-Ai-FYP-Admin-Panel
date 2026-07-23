export function formatNumber(
  value: number | null | undefined,
  options: Intl.NumberFormatOptions = {},
  locale = "en-US",
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }

  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatCompactNumber(
  value: number | null | undefined,
  locale = "en-US",
): string {
  return formatNumber(
    value,
    { notation: "compact", maximumFractionDigits: 1 },
    locale,
  );
}

export function formatPercentage(
  value: number | null | undefined,
  fractionDigits = 1,
  locale = "en-US",
): string {
  return formatNumber(
    value,
    {
      style: "percent",
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    },
    locale,
  );
}
