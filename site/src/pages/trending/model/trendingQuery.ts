import { defaultTrending, languages, periods, topics } from '../../../entities/repository';
import type { TrendingQuery } from '../../../entities/repository';

export function readTrendingQuery(search: URLSearchParams): TrendingQuery {
  return {
    period: periods.find(({ id }) => id === search.get('period'))?.id ?? defaultTrending.period,
    language:
      languages.find(([id]) => id === search.get('language'))?.[0] ?? defaultTrending.language,
    topic: topics.find(([id]) => id === search.get('topic'))?.[0] ?? defaultTrending.topic,
  };
}

export function writeTrendingQuery(query: TrendingQuery) {
  const params = new URLSearchParams();
  if (query.period !== defaultTrending.period) params.set('period', query.period);
  if (query.language !== defaultTrending.language) params.set('language', query.language);
  if (query.topic !== defaultTrending.topic) params.set('topic', query.topic);
  return params;
}
