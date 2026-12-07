/**
 * Shared axis and grid settings.
 *
 * Every chart takes these rather than restating them, so a gridline is the
 * same weight on every panel and the axes stay recessive. Values follow the
 * mark specs: hairline solid gridlines one step off the surface, no axis
 * line, no tick marks, muted tick text (core's `ChartContainer` already fills
 * tick text with `--muted-foreground`).
 */
import { useDirection } from '@/i18n/useDirection'

/** Horizontal gridlines only. Vertical ones fight the marks and add nothing. */
export const GRID_PROPS = {
  vertical: false,
  strokeDasharray: undefined,
  stroke: 'hsl(var(--border))',
  strokeWidth: 1,
} as const

/** A category axis: no line, no ticks, breathing room under the labels. */
export const CATEGORY_AXIS_PROPS = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  minTickGap: 12,
} as const

/** A value axis: narrow, unlined, rounded ticks. */
export const VALUE_AXIS_PROPS = {
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
  width: 44,
} as const

/** The 2px surface ring an end-dot or an active dot carries. */
export const DOT_RING = {
  stroke: 'hsl(var(--card))',
  strokeWidth: 2,
} as const

/** Mark specs: bars are capped rather than filling their slot. */
export const MAX_BAR_SIZE = 24
/** Radius of a bar's data-end. Square at the baseline. */
export const BAR_RADIUS = 4

/** Chart margin; `left` and `right` are physical, as recharts expects. */
export interface ChartMargin {
  top?: number
  right?: number
  bottom?: number
  left?: number
}

/**
 * How a cartesian chart mirrors for the active language. Spread the props onto the matching
 * axis; in English every prop object is empty and `margin` returns its input, so LTR charts are
 * exactly as before.
 *
 * The plot SVG is always laid out left to right (`ChartContainer` pins `direction: ltr` on it,
 * so text anchors stay physical); these props do the mirroring instead.
 */
export interface ChartDirection {
  rtl: boolean
  /** Category X axis (columns, lines, areas): reversed, so the first category is on the right. */
  categoryXAxis: { reversed?: boolean }
  /** Value Y axis: drawn on the right. */
  valueYAxis: { orientation?: 'right' }
  /** Value X axis of a horizontal bar chart: reversed, so bars grow from the right. */
  barValueXAxis: { reversed?: boolean }
  /** Category Y axis of a horizontal bar chart: names on the right. */
  barCategoryYAxis: { orientation?: 'right' }
  /** Swaps a margin's `left` and `right`. */
  margin: <M extends ChartMargin>(margin: M) => M
}

const LTR_CHART: ChartDirection = {
  rtl: false,
  categoryXAxis: {},
  valueYAxis: {},
  barValueXAxis: {},
  barCategoryYAxis: {},
  margin: (margin) => margin,
}

const RTL_CHART: ChartDirection = {
  rtl: true,
  categoryXAxis: { reversed: true },
  valueYAxis: { orientation: 'right' },
  barValueXAxis: { reversed: true },
  barCategoryYAxis: { orientation: 'right' },
  margin: (margin) => ({ ...margin, left: margin.right, right: margin.left }),
}

/**
 * Mirroring for recharts charts in the active language (Arabic: X reversed, Y axis on the right,
 * horizontal bars from the right). Use it in feature-level charts as well as the shared ones:
 *
 *   const dir = useChartDirection()
 *   <BarChart margin={dir.margin({ top: 8, right: 12, left: 0 })}>
 *     <XAxis dataKey="label" {...CATEGORY_AXIS_PROPS} {...dir.categoryXAxis} />
 *     <YAxis {...VALUE_AXIS_PROPS} {...dir.valueYAxis} />
 */
export function useChartDirection(): ChartDirection {
  return useDirection() === 'rtl' ? RTL_CHART : LTR_CHART
}
