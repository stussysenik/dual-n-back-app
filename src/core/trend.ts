// trend model — pure render logic for the home strip.
// One point per recorded block (oldest→newest, 12 max). Accuracy is the mean of the
// non-null modality accuracies; blocks carrying none (impossible in practice) render as 0.
import { HISTORY_CAP, type HistoryRow } from '../state/storage';

export interface TrendPoint {
  acc: number;      // 0..1
  below50: boolean; // under the 50% adaptation boundary
}

export function trendModel(history: HistoryRow[], cap: number = HISTORY_CAP): TrendPoint[] {
  return history.slice(-cap).map((row) => {
    const modalities = [row.acc_visual, row.acc_audio].filter((x): x is number => x != null);
    const acc = modalities.length === 0 ? 0 : modalities.reduce((s, x) => s + x, 0) / modalities.length;
    return { acc, below50: acc < 0.5 };
  });
}
