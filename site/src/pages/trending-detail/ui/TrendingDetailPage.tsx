import { Link, useParams } from 'react-router';
import { TrendingStatus } from '../../../entities/repository/TrendingStatus';
import { weeklyRanking } from '../../../entities/repository/trendingSnapshot';
import { useTrendingSnapshot } from '../../../entities/repository/useTrendingSnapshot';
import { ExternalLink, MissingPage, PageHeading, Panel } from '../../../shared/ui';

export function TrendingDetailPage() {
  const { owner, repo } = useParams();
  const { state, retry } = useTrendingSnapshot();
  if (state.kind !== 'snapshot')
    return (
      <Panel title="트렌딩 저장소">
        <TrendingStatus state={state} retry={retry} />
      </Panel>
    );

  const { snapshot } = state;
  const ranking = weeklyRanking(snapshot);
  const entry = ranking?.items.find(
    ({ repositoryId }) =>
      snapshot.repositories[repositoryId].fullName.toLowerCase() ===
      `${owner}/${repo}`.toLowerCase(),
  );
  if (!entry) return <MissingPage backTo="/trending" backLabel="트렌딩 목록으로 돌아가기" />;

  const repository = snapshot.repositories[entry.repositoryId];
  return (
    <>
      <Link className="text-link back-link" to="/trending">
        트렌딩으로 돌아가기
      </Link>
      <PageHeading title={repository.fullName} description="오픈소스 탐색기 자체 주간 순위" />
      <div className="detail-grid">
        <Panel title="트렌딩 정보">
          <dl className="key-values">
            <div>
              <dt>주간 순위</dt>
              <dd>{entry.rank}위</dd>
            </div>
            <div>
              <dt>스타 순증가</dt>
              <dd>+{entry.netStarsChange.toLocaleString('ko-KR')}</dd>
            </div>
            <div>
              <dt>주요 언어</dt>
              <dd>{repository.primaryLanguage || '—'}</dd>
            </div>
            <div>
              <dt>라이선스</dt>
              <dd>{repository.license}</dd>
            </div>
          </dl>
        </Panel>
        <Panel title="원본 자료">
          <div className="source-links">
            <ExternalLink href={repository.url}>GitHub 저장소 열기</ExternalLink>
            <ExternalLink href={`${repository.url}#readme`}>README 열기</ExternalLink>
          </div>
        </Panel>
      </div>
    </>
  );
}
