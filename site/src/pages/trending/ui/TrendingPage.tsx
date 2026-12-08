import { Link, useSearchParams } from 'react-router';
import {
  defaultTrending,
  getRanking,
  languageLabel,
  periods,
  repositoryUrl,
  trendingPath,
} from '../../../entities/repository';
import { EmptyState, ExternalLink, PageHeading, Panel } from '../../../shared/ui';
import { readTrendingQuery, writeTrendingQuery } from '../model/trendingQuery';
import { TrendingFilters } from './TrendingFilters';

export function TrendingPage() {
  const [search, setSearch] = useSearchParams();
  const query = readTrendingQuery(search);
  const ranking = getRanking(query);
  const period = periods.find(({ id }) => id === query.period)?.label;
  const detailSearch = writeTrendingQuery(query).toString();

  return (
    <>
      <PageHeading
        title="트렌딩"
        description="기간, 언어, 분야를 골라 GitHub에서 주목받는 저장소를 살펴봐요."
      />
      <TrendingFilters query={query} onChange={(next) => setSearch(writeTrendingQuery(next))} />
      <Panel
        title={`${period} Top 10`}
        aside={`GitHub Trending · ${languageLabel(query.language)}`}
      >
        {ranking.length ? (
          <div className="table-scroll">
            <table className="data-table ranking-table">
              <thead>
                <tr>
                  <th scope="col">순위</th>
                  <th scope="col">저장소</th>
                  <th scope="col">한 줄 소개</th>
                  <th scope="col">언어</th>
                  <th scope="col">원본</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map(({ sourceRank, repository }) => (
                  <tr key={repository.fullName}>
                    <td className="rank mono">{String(sourceRank).padStart(2, '0')}</td>
                    <th scope="row">
                      <Link
                        className="item-title mono"
                        to={{ pathname: trendingPath(repository), search: detailSearch }}
                      >
                        {repository.fullName}
                      </Link>
                    </th>
                    <td>{repository.description}</td>
                    <td className="meta mono">{languageLabel(repository.language)}</td>
                    <td>
                      <ExternalLink href={repositoryUrl(repository)}>저장소 보기</ExternalLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="조건에 맞는 저장소가 없어요"
            description="언어나 분야를 바꾸면 더 많은 저장소를 볼 수 있어요."
            action={
              <button
                className="button"
                type="button"
                onClick={() => setSearch(writeTrendingQuery(defaultTrending))}
              >
                필터 초기화
              </button>
            }
          />
        )}
      </Panel>
    </>
  );
}
