> [!IMPORTANT]
> **This repository has moved.** The code of `ng-hub-ui-metrics` lives in [`hub-ui`](https://github.com/hub-env/hub-ui/tree/main/projects/metrics), with the other Hub UI packages. Issues and pull requests go there. The npm package is the same.

# ng-hub-ui-metrics

[Español](./README.es.md) | **English**

[![NPM Version](https://img.shields.io/npm/v/ng-hub-ui-metrics.svg)](https://www.npmjs.com/package/ng-hub-ui-metrics)
[![Angular](https://img.shields.io/badge/Angular-21%2B-red.svg)](https://angular.dev)
[![License](https://img.shields.io/npm/l/ng-hub-ui-metrics.svg)](LICENSE)

Read-only value visualizations for Angular 21+ — a linear **progress** bar, a graded **meter** gauge, a circular **ring** (gauge) and an inline **sparkline** trend — bundled into a single standalone, signal-driven library. Its only runtime dependency is `ng-hub-ui-utils` (a required peer, where the shared accent resolver lives); every colour and dimension is a `--hub-*` CSS custom property derived from the shared design-system tokens.

## Documentation and Live Examples

This package is part of [Hub UI](https://hubui.dev/en/), a collection of Angular component libraries for standalone apps.

- Docs: https://hubui.dev/en/metrics/overview/
- Live examples: https://hubui.dev/en/metrics/examples/
- Hub UI: https://hubui.dev/en/
- Hub UI on GitHub (issues, roadmap and contributing): https://github.com/hub-env/hub-ui

## 🧩 Library Family `ng-hub-ui`

This library is part of the **ng-hub-ui** ecosystem:

- [**ng-hub-ui-action-sheet**](https://www.npmjs.com/package/ng-hub-ui-action-sheet)
- [**ng-hub-ui-avatar**](https://www.npmjs.com/package/ng-hub-ui-avatar)
- [**ng-hub-ui-badges**](https://www.npmjs.com/package/ng-hub-ui-badges)
- [**ng-hub-ui-board**](https://www.npmjs.com/package/ng-hub-ui-board)
- [**ng-hub-ui-breadcrumbs**](https://www.npmjs.com/package/ng-hub-ui-breadcrumbs)
- [**ng-hub-ui-buttons**](https://www.npmjs.com/package/ng-hub-ui-buttons)
- [**ng-hub-ui-calendar**](https://www.npmjs.com/package/ng-hub-ui-calendar)
- [**ng-hub-ui-forms**](https://www.npmjs.com/package/ng-hub-ui-forms)
- [**ng-hub-ui-history**](https://www.npmjs.com/package/ng-hub-ui-history)
- [**ng-hub-ui-metrics**](https://www.npmjs.com/package/ng-hub-ui-metrics) ← You are here
- [**ng-hub-ui-milestones**](https://www.npmjs.com/package/ng-hub-ui-milestones)
- [**ng-hub-ui-modal**](https://www.npmjs.com/package/ng-hub-ui-modal)
- [**ng-hub-ui-nav**](https://www.npmjs.com/package/ng-hub-ui-nav)
- [**ng-hub-ui-paginable**](https://www.npmjs.com/package/ng-hub-ui-paginable)
- [**ng-hub-ui-panels**](https://www.npmjs.com/package/ng-hub-ui-panels)
- [**ng-hub-ui-portal**](https://www.npmjs.com/package/ng-hub-ui-portal)
- [**ng-hub-ui-skeleton**](https://www.npmjs.com/package/ng-hub-ui-skeleton)
- [**ng-hub-ui-sortable**](https://www.npmjs.com/package/ng-hub-ui-sortable)
- [**ng-hub-ui-spreadsheet**](https://www.npmjs.com/package/ng-hub-ui-spreadsheet)
- [**ng-hub-ui-stepper**](https://www.npmjs.com/package/ng-hub-ui-stepper)
- [**ng-hub-ui-toast**](https://www.npmjs.com/package/ng-hub-ui-toast)
- [**ng-hub-ui-utils**](https://www.npmjs.com/package/ng-hub-ui-utils)

---

## 🚀 Quick Start

### 1. Install

```bash
npm install ng-hub-ui-metrics ng-hub-ui-utils
```

> **`ng-hub-ui-utils` is a required peer dependency** (`>=22.7.0`): `<hub-progress>`
> resolves its `color` input through the shared `resolveHubAccent` helper that lives
> there. Installing `ng-hub-ui-metrics` alone leaves an unresolved import. `ng add ng-hub-ui`
> pulls it in for you.

> **Theming (recommended):** install the shared design tokens so the metrics —
> and every other ng-hub-ui library — read the same palette and dark-mode colours:
>
> ```bash
> npm install ng-hub-ui-ds
> ```
>
> ```css
> @import 'ng-hub-ui-ds/styles/tokens/hub-tokens.css';
> ```
>
> It is an **optional** peer dependency: every component ships sensible CSS
> fallbacks and works without it.

### 2. Import the standalone components

```typescript
import { HubProgressComponent, HubMeterComponent, HubRingComponent, HubSparklineComponent } from 'ng-hub-ui-metrics';

@Component({
    standalone: true,
    imports: [HubProgressComponent, HubMeterComponent, HubRingComponent, HubSparklineComponent],
    template: `
        <hub-progress [value]="72" label="Upload" [showValue]="true" color="info" />

        <hub-meter [value]="0.82" [low]="0.3" [high]="0.7" [optimum]="0.9" />

        <hub-ring [value]="0.86" [thresholds]="{ low: 0.4, high: 0.75 }">Score</hub-ring>

        <hub-sparkline [values]="[120, 132, 128, 150, 171, 165, 190]" showChange label="Visits" />
    `
})
export class DashboardComponent {}
```

---

## 📦 Description

`ng-hub-ui-metrics` closes a common gap in product dashboards: read-only value
visualizations that every app otherwise hand-rolls. The four primitives cover
the recurring shapes — a linear bar, a graded gauge, a circular ring and an inline trend — with a
consistent, token-driven look and a correct ARIA contract, so you pay the
ceremony once.

## 🎯 Components

### `<hub-progress>` — linear bar

A determinate or indeterminate progress bar. Host role `progressbar`.

| Input | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | `0` | Current value on the `[0, max]` scale. |
| `max` | `number` | `100` | Upper bound of the scale. |
| `indeterminate` | `boolean` | `false` | Loops the bar and drops `aria-valuenow`. |
| `color` | `HubMetricsColor \| undefined` | `undefined` | Optional semantic accent (`primary`, `success`, `neutral`, …); applied inline when set. Omit to let a theme (mixin / token override) drive the accent — it defaults to `primary`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Bar thickness. |
| `showValue` | `boolean` | `false` | Render the rounded percentage. |
| `label` | `string` | `''` | Accessible label (`aria-label`) and leading caption. |

### `<hub-meter>` — graded gauge

A gauge following HTML `<meter>` semantics; the fill colour reflects the band
the value falls in. Host role `meter`.

| Input | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | `0` | Current measurement. |
| `min` | `number` | `0` | Lower bound of the scale. |
| `max` | `number` | `1` | Upper bound of the scale. |
| `low` | `number \| undefined` | `undefined` | Upper limit of the "low" region (defaults to `min`). |
| `high` | `number \| undefined` | `undefined` | Lower limit of the "high" region (defaults to `max`). |
| `optimum` | `number \| undefined` | `undefined` | Preferred point (defaults to the midpoint). |
| `label` | `string` | `''` | Accessible label (`aria-label`). `role="meter"` is named by the author only, so set it. |

The computed band is exposed as `data-band` (`low` / `optimum` / `high`) and
maps to `--hub-meter-low-bg` / `--hub-meter-optimum-bg` / `--hub-meter-high-bg`.

### `<hub-ring>` — circular gauge (alias `hubGauge`)

A normalized score drawn as an SVG arc, with an optional centre caption
projected via `<ng-content>`. Host role `meter`.

| Input | Type | Default | Description |
|---|---|---|---|
| `value` | `number` | `0` | Score as a `0..1` ratio or a `0..max` figure. |
| `max` | `number` | `1` | Value is normalized against this. |
| `size` | `number \| string \| undefined` | `undefined` | Outer diameter (number → px), applied inline when set. Omit it to let the `--hub-ring-size` token drive the diameter — it defaults to `4rem`. |
| `thickness` | `number \| string \| undefined` | `undefined` | Stroke width (number → px), applied inline when set. Omit it to let the `--hub-ring-thickness` token drive the stroke — it defaults to `0.5rem`. |
| `thresholds` | `{ low?: number; high?: number }` | `undefined` | Recolours the arc by band. |
| `showValue` | `boolean` | `true` | Render the rounded percentage in the centre. |
| `label` | `string` | `''` | Accessible label (`aria-label`). Neither the caption nor the percentage can name a `role="meter"`, so set it. |

### `<hub-sparkline>` — inline trend

A short series drawn as an SVG line or bars, with the last value highlighted and,
optionally, the change against the first one. The chart is hidden from assistive
technology; the host is a single `role="img"` named by a summary sentence, so the
trend never depends on colour. The change indicator adds an arrow and an explicit sign.

| Input | Type | Default | Description |
|---|---|---|---|
| `values` | `readonly number[]` | `[]` | Series to draw, oldest first. Non-finite entries are ignored. |
| `labels` | `readonly string[]` | `[]` | Optional caption per value, shown as the native tooltip of each point or bar. |
| `type` | `'line' \| 'bar'` | `'line'` | Polyline through the values, or one bar per value on a zero baseline. |
| `showChange` | `boolean` | `false` | Print the change against the first value (arrow, sign and percentage) beside the chart. |
| `lowerIsBetter` | `boolean` | `false` | Paints a fall with the positive colour and a rise with the negative one (error rate, load time). |
| `label` | `string` | `''` | What the series measures; prefixed to the spoken summary. |
| `summaryLabel` | `string` | `'Trend: from {first} to {last}, {change}'` | Spoken sentence; `{first}`, `{last}` and `{change}` are replaced. The library ships no translations: pass your own translated sentence. Numbers are formatted with the application `LOCALE_ID`. |

The change is a percentage of the first value, or the absolute difference when the
first value is `0`. The direction is published as a host class (`hub-sparkline--up` /
`--down` / `--flat`) and the semantic reading as `hub-sparkline--positive` /
`--negative` / `--neutral`.

---

## 🎨 Styling

Every visual detail is a `--hub-*` CSS custom property. Each component declares
its defaults on its own host element, at zero specificity (`:where(:host)`), so a
value set **on the element** wins over one inherited from a bare ancestor. Set the tokens on the component element, or on a wrapper that
*targets the components as descendants* (`.wrapper :where(.hub-ring) { … }`) — which
is exactly what the `hub-metrics-theme()` mixin emits. For `<hub-progress>` prefer the
per-instance `color` input for one-off semantic tints.

### `hub-progress`

| Token | Default | Description |
|---|---|---|
| `--hub-progress-accent` | `--hub-sys-color-primary` | Root accent the other slots derive from; what the `color` input and the mixin's `$accent` write. |
| `--hub-progress-track-bg` | tint of the accent | Track background. |
| `--hub-progress-indicator-bg` | `--hub-progress-accent` | Filled indicator colour. |
| `--hub-progress-height` | `0.5rem` | Bar thickness. |
| `--hub-progress-radius` | `50rem` | Corner radius. |

### `hub-meter`

| Token | Default | Description |
|---|---|---|
| `--hub-meter-track-bg` | subtle neutral | Track background. |
| `--hub-meter-low-bg` | `--hub-sys-color-danger` | "Below target" fill. |
| `--hub-meter-optimum-bg` | `--hub-sys-color-success` | "On target" fill. |
| `--hub-meter-high-bg` | `--hub-sys-color-warning` | "Above target" fill. |
| `--hub-meter-height` | `0.5rem` | Bar thickness. |
| `--hub-meter-radius` | `50rem` | Corner radius. |

### `hub-ring`

| Token | Default | Description |
|---|---|---|
| `--hub-ring-size` | `4rem` | Outer diameter. |
| `--hub-ring-thickness` | `0.5rem` | Stroke width. |
| `--hub-ring-track` | subtle neutral | Track (unfilled) stroke. |
| `--hub-ring-indicator` | `--hub-sys-color-primary` | Indicator stroke. |
| `--hub-ring-caption-color` | `--hub-sys-text-body` | Centre caption colour. |
| `--hub-ring-low-color` | `--hub-sys-color-danger` | Stroke below the low threshold. |
| `--hub-ring-high-color` | `--hub-sys-color-success` | Stroke at/above the high threshold. |

### `hub-sparkline`

| Token | Default | Description |
|---|---|---|
| `--hub-sparkline-width` | `6rem` | Chart width. |
| `--hub-sparkline-height` | `2rem` | Chart height. |
| `--hub-sparkline-thickness` | `2px` | Line weight; the last-value dot is three times this. |
| `--hub-sparkline-color` | `--hub-sys-color-primary` | Line colour. |
| `--hub-sparkline-bar-color` | tint of the line colour | Bars before the last one. |
| `--hub-sparkline-highlight` | `--hub-sparkline-color` | Last point or last bar. |
| `--hub-sparkline-positive` | `--hub-sys-color-success` | Change indicator when the move is the good one. |
| `--hub-sparkline-negative` | `--hub-sys-color-danger` | Change indicator when the move is the bad one. |
| `--hub-sparkline-flat` | `--hub-sys-text-muted` | Change indicator when first and last are equal. |
| `--hub-sparkline-change-color` | `--hub-sparkline-flat` | Resolved change colour; the tone class swaps it for the positive or negative one. |

### One-call Sass theming

```scss
@use 'ng-hub-ui-metrics/styles' as hub;

.app-dashboard {
    @include hub.hub-metrics-theme($accent: var(--hub-sys-color-info), $radius: 0.25rem);
}
```

---

## 💼 Commercial support

These libraries are maintained by [Carlos Morcillo Fernández](https://www.carlosmorcillo.com), a freelance frontend architect working with teams that build and maintain Angular applications.

If your team depends on Hub-UI and needs more than an issue thread can solve, that is my day job: architecture audits, design systems, Angular migrations and team mentoring. For projects that also need design and a full team, I run them through [Frog Hub](https://froghub.es), my development studio.

Have a look at [the services](https://www.carlosmorcillo.com/en/services/) or [tell me about your project](https://www.carlosmorcillo.com/en/contact/).

## 📄 License

MIT © [Carlos Morcillo Fernández](https://www.carlosmorcillo.com)
