import { Link } from 'react-router';
import { TrendingStatus } from '../../../entities/repository/TrendingStatus';
import { observedDate, weeklyRanking } from '../../../entities/repository/trendingSnapshot';
import { useTrendingSnapshot } from '../../../entities/repository/useTrendingSnapshot';
import { ExternalLink, PageHeading, Panel } from '../../../shared/ui';

export function TrendingPage() {
  const { state, retry } = useTrendingSnapshot();
  const snapshot = state.kind === 'snapshot' ? state.snapshot : undefined;
  const ranking = snapshot ? weeklyRanking(snapshot) : undefined;

  return (
    <>
      <PageHeading
        title="트렌딩"
        description="공식 GitHub API에서 관측한 후보를 최근 7일 스타 순증가로 정렬해요."
      />
      <Panel title="주간 Top 10" aside="오픈소스 탐색기 자체 순위">
        {ranking && (
          <p className="meta">
            마지막 관측 ·{' '}
            <time dateTime={ranking.observedAt}>{observedDate(ranking.observedAt)} KST</time>
          </p>
        )}
        {ranking?.status === 'ready' && ranking.items.length > 0 && snapshot ? (
          <div className="table-scroll">
            <table className="data-table ranking-table">
              <thead>
                <tr>
                  <th scope="col">순위</th>
                  <th scope="col">저장소</th>
                  <th scope="col">스타 순증가</th>
                  <th scope="col">언어</th>
                  <th scope="col">원본</th>
                </tr>
              </thead>
              <tbody>
                {ranking.items.slice(0, 10).map((item) => {
                  const repository = snapshot.repositories[item.repositoryId];
                  return (
                    <tr key={item.repositoryId}>
                      <td className="rank mono">{String(item.rank).padStart(2, '0')}</td>
                      <th scope="row">
                        <Link className="item-title mono" to={`/trending/${repository.fullName}`}>
                          {repository.fullName}
                        </Link>
                      </th>
                      <td className="mono">+{item.netStarsChange.toLocaleString('ko-KR')}</td>
                      <td className="meta mono">{repository.primaryLanguage || '—'}</td>
                      <td>
                        <ExternalLink href={repository.url}>저장소 보기</ExternalLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <TrendingStatus state={state} retry={retry} />
        )}
      </Panel>
    </>
  );
}
