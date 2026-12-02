import { describe, expect, it } from 'vitest';
import { renderCard } from '../../../src/card/run-renderer.js';
import { renderText } from '../../../src/card/text-renderer.js';
import { initialState, reduce, type RunState } from '../../../src/card/run-state.js';

const START = Date.UTC(2026, 11, 2, 12, 0, 0);

function running(): RunState {
  return { ...initialState, startedAt: START };
}

describe('elapsed time footer', () => {
  it('shows seconds while running in card mode', () => {
    const card = JSON.stringify(renderCard(running(), { now: START + 12_000 }));
    expect(card).toContain('已运行 12秒');
  });

  it('shows seconds while running in markdown mode', () => {
    const text = renderText(running(), { now: START + 12_000 });
    expect(text).toContain('已运行 12秒');
  });

  it('formats minutes with zero-padded seconds', () => {
    expect(renderText(running(), { now: START + 83_000 })).toContain('已运行 1分23秒');
    expect(renderText(running(), { now: START + 65_000 })).toContain('已运行 1分05秒');
  });

  it('shows the total when the run is done', () => {
    const done = reduce(
      reduce(running(), { type: 'text', delta: 'answer' }),
      { type: 'done', terminationReason: 'normal' },
    );
    expect(JSON.stringify(renderCard(done, { now: START + 5_000 }))).toContain('用时 5秒');
    expect(renderText(done, { now: START + 5_000 })).toContain('用时 5秒');
  });

  it('keeps an empty finished reply empty so it can be recalled', () => {
    const done = reduce(running(), { type: 'done', terminationReason: 'normal' });
    expect(renderText(done, { now: START + 5_000 })).toBe('');
  });

  it('leaves output unchanged when startedAt is absent', () => {
    expect(renderText(initialState, { now: START })).toBe('_🧠 正在思考…_');
    expect(JSON.stringify(renderCard(initialState, { now: START }))).not.toContain('已运行');
  });
});
