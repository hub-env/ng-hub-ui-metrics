import { booleanAttribute, ChangeDetectionStrategy, Component, computed, inject, input, LOCALE_ID } from '@angular/core';
import { HubSparklineDirection, HubSparklineTone, HubSparklineType } from './sparkline.types';

/** Logical drawing area of the SVG; CSS stretches it to the `--hub-sparkline-*` size. */
const WIDTH = 100;
const HEIGHT = 30;
/** Vertical breathing room so a stroke at the extremes is not cut by the viewBox. */
const PADDING = 2;
/** Share of each slot a bar fills; the rest is the gap between bars. */
const BAR_FILL = 0.7;
/** Shortest bar drawn, so a zero value still leaves something to hover and highlight. */
const MIN_BAR_HEIGHT = 1;

/** Figures derived from the series: the two ends and how far apart they are. */
interface SparklineStats {
	first: number;
	last: number;
	direction: HubSparklineDirection;
	/** Signed change, as a percentage of the first value, or the absolute difference when it is zero. */
	change: string;
}

/** One drawn point of the line form. */
interface SparklinePoint {
	x: number;
	y: number;
	last: boolean;
	title: string | null;
}

/** One drawn bar of the bar form. */
interface SparklineBar {
	x: number;
	y: number;
	width: number;
	height: number;
	last: boolean;
	title: string | null;
}

/**
 * Inline trend chart for a short series of numbers (a week of visits, the last
 * ten orders): a line or a row of bars drawn as SVG, with the last value
 * highlighted and, optionally, the change against the first one.
 *
 * The chart itself is `aria-hidden`; the host is a single `role="img"` named by
 * a sentence built from {@link summaryLabel}, so the direction and size of the
 * change reach assistive technology as text and never depend on colour. The
 * change indicator repeats that with an arrow and an explicit sign for the same
 * reason. Geometry is computed in a fixed `100 × 30` space and stretched by CSS,
 * with non-scaling strokes so the line weight does not follow the aspect ratio.
 *
 * @example
 * ```html
 * <hub-sparkline [values]="[120, 132, 128, 150, 171, 165, 190]" showChange label="Visits" />
 * ```
 */
@Component({
	selector: 'hub-sparkline',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './sparkline.component.html',
	styleUrl: './sparkline.component.scss',
	host: {
		class: 'hub-sparkline',
		'[class]': 'hostClasses()',
		'[attr.role]': 'ariaLabel() ? "img" : null',
		'[attr.aria-label]': 'ariaLabel() || null'
	}
})
export class HubSparklineComponent {
	private readonly locale = inject(LOCALE_ID);

	/** Series to draw, oldest first. Non-finite entries are ignored. */
	readonly values = input<readonly number[]>([]);

	/**
	 * Optional caption for each value, in the same order. It only feeds the native
	 * tooltip of each point or bar, so it never has to carry meaning on its own.
	 */
	readonly labels = input<readonly string[]>([]);

	/** Drawing form: a polyline (`line`) or one bar per value (`bar`). */
	readonly type = input<HubSparklineType>('line');

	/** Whether the change against the first value is printed beside the chart. */
	readonly showChange = input(false, { transform: booleanAttribute });

	/**
	 * Marks a falling series as the good outcome (error rate, load time), so the
	 * change indicator paints a fall with the positive colour and a rise with the
	 * negative one.
	 */
	readonly lowerIsBetter = input(false, { transform: booleanAttribute });

	/** What the series measures. Prefixed to the spoken summary when set. */
	readonly label = input<string>('');

	/**
	 * Sentence spoken for the chart, with `{first}`, `{last}` and `{change}`
	 * replaced by the formatted first value, last value and change. The library
	 * ships no translations: pass the translated sentence from your own i18n.
	 */
	readonly summaryLabel = input<string>('Trend: from {first} to {last}, {change}');

	/** The finite values, in order. */
	private readonly series = computed(() => this.values().filter((value) => Number.isFinite(value)));

	/** First and last value plus the formatted change; `null` for an empty series. */
	protected readonly stats = computed<SparklineStats | null>(() => {
		const series = this.series();
		if (!series.length) {
			return null;
		}
		const first = series[0];
		const last = series[series.length - 1];
		const delta = last - first;
		const change =
			first === 0
				? this.format(delta, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
				: this.format(delta / Math.abs(first), {
						style: 'percent',
						signDisplay: 'exceptZero',
						maximumFractionDigits: 1
					});
		return { first, last, direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat', change };
	});

	/** Whether the move reads as good, bad or neutral for this series. */
	protected readonly tone = computed<HubSparklineTone>(() => {
		const direction = this.stats()?.direction ?? 'flat';
		if (direction === 'flat') {
			return 'neutral';
		}
		return (direction === 'up') !== this.lowerIsBetter() ? 'positive' : 'negative';
	});

	/** Glyph repeating the direction for readers who cannot tell the colours apart. */
	protected readonly arrow = computed(() => {
		const direction = this.stats()?.direction;
		return direction === 'up' ? '\u25B2' : direction === 'down' ? '\u25BC' : '\u2013';
	});

	/** Spoken description of the chart; empty when there is nothing to draw. */
	protected readonly ariaLabel = computed(() => {
		const stats = this.stats();
		if (!stats) {
			return '';
		}
		const summary = this.summaryLabel()
			.replace('{first}', this.format(stats.first, { maximumFractionDigits: 2 }))
			.replace('{last}', this.format(stats.last, { maximumFractionDigits: 2 }))
			.replace('{change}', stats.change);
		return this.label() ? `${this.label()}. ${summary}` : summary;
	});

	/** Shapes to draw for the current type, in the `100 × 30` space. */
	protected readonly geometry = computed(() => {
		const series = this.series();
		const labels = this.labels();
		const title = (index: number): string | null =>
			labels[index] ? `${labels[index]}: ${this.format(series[index], { maximumFractionDigits: 2 })}` : null;

		if (this.type() === 'bar') {
			return { path: '', points: [] as SparklinePoint[], bars: this.bars(series, title) };
		}
		const points = this.points(series, title);
		const path = points.length > 1 ? points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ') : '';
		return { path, points, bars: [] as SparklineBar[] };
	});

	/** Host modifier classes: drawing form, direction and whether that direction is good. */
	protected readonly hostClasses = computed(() =>
		[
			'hub-sparkline',
			`hub-sparkline--${this.type()}`,
			`hub-sparkline--${this.stats()?.direction ?? 'flat'}`,
			`hub-sparkline--${this.tone()}`
		].join(' ')
	);

	/** Points of the line form, scaled between the series minimum and maximum. */
	private points(series: readonly number[], title: (index: number) => string | null): SparklinePoint[] {
		const min = Math.min(...series);
		const range = Math.max(...series) - min;
		return series.map((value, index) => ({
			x: series.length === 1 ? WIDTH / 2 : round((index / (series.length - 1)) * WIDTH),
			y: range === 0 ? HEIGHT / 2 : round(HEIGHT - PADDING - ((value - min) / range) * (HEIGHT - 2 * PADDING)),
			last: index === series.length - 1,
			title: title(index)
		}));
	}

	/** Bars of the bar form, standing on the zero line (or the series edge when it never crosses zero). */
	private bars(series: readonly number[], title: (index: number) => string | null): SparklineBar[] {
		const floor = Math.min(0, ...series);
		const ceiling = Math.max(0, ...series);
		const range = ceiling - floor || 1;
		const scale = (value: number): number => HEIGHT - PADDING - ((value - floor) / range) * (HEIGHT - 2 * PADDING);
		const slot = WIDTH / series.length;
		const width = slot * BAR_FILL;
		const zero = scale(0);

		return series.map((value, index) => {
			const top = scale(value);
			const height = Math.max(MIN_BAR_HEIGHT, Math.abs(zero - top));
			return {
				x: round(index * slot + (slot - width) / 2),
				y: round(value >= 0 ? zero - height : zero),
				width: round(width),
				height: round(height),
				last: index === series.length - 1,
				title: title(index)
			};
		});
	}

	/** Formats with the application locale so separators and the sign follow the reader's language. */
	private format(value: number, options: Intl.NumberFormatOptions): string {
		return new Intl.NumberFormat(this.locale, options).format(value);
	}
}

/** Keeps the path data short; two decimals are far below a pixel at any realistic size. */
function round(value: number): number {
	return Math.round(value * 100) / 100;
}
