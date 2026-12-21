/**
 * Drawing form of a `hub-sparkline`: a polyline through the values, or one bar
 * per value standing on a zero baseline.
 */
export type HubSparklineType = 'line' | 'bar';

/** Whether the last value ended above, below or level with the first one. */
export type HubSparklineDirection = 'up' | 'down' | 'flat';

/**
 * Semantic reading of the {@link HubSparklineDirection}: whether the move is good,
 * bad or neutral once `lowerIsBetter` is taken into account. Drives the colour of
 * the change indicator.
 */
export type HubSparklineTone = 'positive' | 'negative' | 'neutral';
