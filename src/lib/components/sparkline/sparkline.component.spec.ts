import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HubSparklineComponent } from './sparkline.component';
import { HubSparklineType } from './sparkline.types';

@Component({
	standalone: true,
	imports: [HubSparklineComponent],
	template: `<hub-sparkline
		[values]="values"
		[labels]="labels"
		[type]="type"
		[showChange]="showChange"
		[lowerIsBetter]="lowerIsBetter"
		[label]="label"
		[summaryLabel]="summaryLabel"
	/>`
})
class HostSparklineComponent {
	values: number[] = [100, 120, 110, 150];
	labels: string[] = [];
	type: HubSparklineType = 'line';
	showChange = false;
	lowerIsBetter = false;
	label = '';
	summaryLabel = 'Trend: from {first} to {last}, {change}';
}

describe('HubSparklineComponent', () => {
	beforeEach(() => {
		TestBed.configureTestingModule({ imports: [HostSparklineComponent] });
	});

	function render(patch: Partial<HostSparklineComponent> = {}): HTMLElement {
		const fixture = TestBed.createComponent(HostSparklineComponent);
		Object.assign(fixture.componentInstance, patch);
		fixture.detectChanges();
		return fixture.nativeElement.querySelector('hub-sparkline');
	}

	it('is an image named by a summary of the trend', () => {
		const host = render();

		expect(host.getAttribute('role')).toBe('img');
		expect(host.getAttribute('aria-label')).toBe('Trend: from 100 to 150, +50%');
		expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
	});

	it('takes the summary sentence from the consumer so it can be translated', () => {
		const host = render({ summaryLabel: 'Tendencia: de {first} a {last} ({change})' });

		expect(host.getAttribute('aria-label')).toBe('Tendencia: de 100 a 150 (+50%)');
	});

	it('puts the measured name before the summary', () => {
		const host = render({ label: 'Visits' });

		expect(host.getAttribute('aria-label')).toBe('Visits. Trend: from 100 to 150, +50%');
	});

	it('exposes no image and no name when there is nothing to draw', () => {
		const host = render({ values: [] });

		expect(host.getAttribute('role')).toBeNull();
		expect(host.getAttribute('aria-label')).toBeNull();
	});

	it('ignores non-finite values', () => {
		const host = render({ values: [100, Number.NaN, 150] });

		expect(host.getAttribute('aria-label')).toBe('Trend: from 100 to 150, +50%');
	});

	it('reports a negative change with a sign', () => {
		const host = render({ values: [200, 150] });

		expect(host.getAttribute('aria-label')).toBe('Trend: from 200 to 150, -25%');
	});

	it('reports the absolute difference when the series starts at zero', () => {
		const host = render({ values: [0, 12] });

		expect(host.getAttribute('aria-label')).toBe('Trend: from 0 to 12, +12');
	});

	it('reports an unchanged series without a sign', () => {
		const host = render({ values: [5, 9, 5] });

		expect(host.getAttribute('aria-label')).toBe('Trend: from 5 to 5, 0%');
		expect(host.className).toContain('hub-sparkline--flat');
		expect(host.className).toContain('hub-sparkline--neutral');
	});

	it('draws a polyline with one point per value and highlights the last one', () => {
		const host = render();

		expect(host.querySelectorAll('.hub-sparkline__line').length).toBe(1);
		expect(host.querySelectorAll('.hub-sparkline__point').length).toBe(4);
		const last = host.querySelectorAll('.hub-sparkline__point--last');
		expect(last.length).toBe(1);
		expect(last[0]).toBe(host.querySelectorAll('.hub-sparkline__point')[3]);
	});

	it('keeps the line inside the drawing area and ends it on the right edge', () => {
		const host = render();
		const d = host.querySelector('.hub-sparkline__line')?.getAttribute('d') ?? '';
		const coordinates = [...d.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

		expect(coordinates.length).toBe(4);
		expect(coordinates[0][0]).toBe(0);
		expect(coordinates[3][0]).toBe(100);
		for (const [, y] of coordinates) {
			expect(y).toBeGreaterThanOrEqual(0);
			expect(y).toBeLessThanOrEqual(30);
		}
		// the highest value sits above the lowest
		expect(coordinates[3][1]).toBeLessThan(coordinates[0][1]);
	});

	it('draws a single value as a lone highlighted point with no line', () => {
		const host = render({ values: [7] });

		expect(host.querySelector('.hub-sparkline__line')).toBeNull();
		expect(host.querySelectorAll('.hub-sparkline__point--last').length).toBe(1);
	});

	it('draws one bar per value and highlights the last one when the type is bar', () => {
		const host = render({ type: 'bar' });

		expect(host.querySelector('.hub-sparkline__line')).toBeNull();
		expect(host.querySelectorAll('.hub-sparkline__bar').length).toBe(4);
		expect(host.querySelectorAll('.hub-sparkline__bar--last').length).toBe(1);
		expect(host.className).toContain('hub-sparkline--bar');
	});

	it('scales bars from a zero baseline, so the tallest value is the tallest bar', () => {
		const host = render({ type: 'bar', values: [10, 40, 20] });
		const heights = [...host.querySelectorAll('.hub-sparkline__bar')].map((bar) => Number(bar.getAttribute('height')));

		expect(heights[1]).toBeGreaterThan(heights[2]);
		expect(heights[2]).toBeGreaterThan(heights[0]);
	});

	it('keeps a zero value visible as a minimal bar', () => {
		const host = render({ type: 'bar', values: [0, 5] });
		const first = host.querySelectorAll('.hub-sparkline__bar')[0];

		expect(Number(first.getAttribute('height'))).toBeGreaterThan(0);
	});

	it('titles each point with its label and value when labels are given', () => {
		const host = render({ labels: ['Mon', 'Tue', 'Wed', 'Thu'] });
		const titles = [...host.querySelectorAll('.hub-sparkline__point title')].map((title) => title.textContent);

		expect(titles).toEqual(['Mon: 100', 'Tue: 120', 'Wed: 110', 'Thu: 150']);
	});

	it('renders no titles without labels', () => {
		expect(render().querySelectorAll('title').length).toBe(0);
	});

	it('prints the change with an arrow and a sign only when asked', () => {
		expect(render().querySelector('.hub-sparkline__change')).toBeNull();

		const change = render({ showChange: true }).querySelector('.hub-sparkline__change');
		expect(change?.textContent?.trim()).toBe('\u25B2+50%');
		expect(change?.getAttribute('aria-hidden')).toBe('true');
	});

	it('reads a rise as positive and a fall as negative by default', () => {
		expect(render({ values: [1, 2] }).className).toContain('hub-sparkline--positive');
		expect(render({ values: [2, 1] }).className).toContain('hub-sparkline--negative');
	});

	it('flips the tone when a lower value is the good one', () => {
		expect(render({ values: [1, 2], lowerIsBetter: true }).className).toContain('hub-sparkline--negative');
		expect(render({ values: [2, 1], lowerIsBetter: true }).className).toContain('hub-sparkline--positive');
	});
});
