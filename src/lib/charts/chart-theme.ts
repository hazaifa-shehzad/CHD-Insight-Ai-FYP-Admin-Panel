export const chartTheme = {
  colors: [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ],
  grid: "hsl(var(--border))",
  axis: "hsl(var(--muted-foreground))",
  tooltip: {
    background: "hsl(var(--popover))",
    border: "hsl(var(--border))",
    text: "hsl(var(--popover-foreground))",
  },
} as const;

export const sharedCartesianGridProps = {
  stroke: chartTheme.grid,
  strokeDasharray: "4 4",
  vertical: false,
} as const;

export const sharedAxisProps = {
  axisLine: false,
  tickLine: false,
  tick: {
    fill: chartTheme.axis,
    fontSize: 12,
  },
} as const;
