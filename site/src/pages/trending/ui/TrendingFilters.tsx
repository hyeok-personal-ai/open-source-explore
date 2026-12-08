import { languages, periods, topics } from '../../../entities/repository';
import type { Language, Topic, TrendingQuery } from '../../../entities/repository';

export function TrendingFilters({
  query,
  onChange,
}: {
  query: TrendingQuery;
  onChange: (query: TrendingQuery) => void;
}) {
  return (
    <div className="ranking-toolbar">
      <div className="filters">
        <div className="segmented" role="group" aria-label="기간">
          {periods.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === query.period}
              onClick={() => onChange({ ...query, period: id })}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="select-filter">
          <span className="sr-only">언어</span>
          <select
            value={query.language}
            onChange={(event) => onChange({ ...query, language: event.target.value as Language })}
          >
            {languages.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="select-filter">
          <span className="sr-only">분야</span>
          <select
            value={query.topic}
            onChange={(event) => onChange({ ...query, topic: event.target.value as Topic })}
          >
            {topics.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <span className="meta">
        예시 수집 시각 · <time dateTime="2026-12-07T09:00:00+09:00">2026.12.07 09:00 KST</time>
      </span>
    </div>
  );
}
