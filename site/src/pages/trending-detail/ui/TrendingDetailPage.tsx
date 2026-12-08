import { Link, useLocation, useParams } from 'react-router';
import {
  findRepository,
  getRanking,
  languageLabel,
  periods,
  repositoryUrl,
  defaultTrending,
  languages,
} from '../../../entities/repository';
import { ExternalLink, MissingPage, PageHeading, Panel } from '../../../shared/ui';

export function TrendingDetailPage() {
  const { owner, repo } = useParams();
  const { search } = useLocation();
  const repository = findRepository(owner, repo);
  if (!repository) return <MissingPage backTo="/trending" backLabel="트렌딩 목록으로 돌아가기" />;

  const searchParams = new URLSearchParams(search);
  const period = periods.find((item) => item.id === searchParams.get('period')) ?? periods[1];
  const language =
    languages.find(([id]) => id === searchParams.get('language'))?.[0] ?? defaultTrending.language;
  const rank = getRanking({ period: period.id, language, topic: 'all' }).find(
    (entry) => entry.repository === repository,
  )?.sourceRank;
  const url = repositoryUrl(repository);

  return (
    <>
      <Link className="text-link back-link" to={{ pathname: '/trending', search }}>
        트렌딩으로 돌아가기
      </Link>
      <PageHeading title={repository.fullName} description={repository.description} />
      <div className="detail-grid">
        <div className="panel-stack">
          <Panel title="어떤 문제를 풀어요?">
            <p>{repository.studyNote}</p>
          </Panel>
          <Panel title="어디부터 보면 좋아요?">
            <ol className="reading-list">
              {repository.documentation.map(({ label, url: docsUrl }, index) => (
                <li key={docsUrl}>
                  <span className="rank mono">{String(index + 1).padStart(2, '0')}</span>
                  <ExternalLink href={docsUrl}>{label} 열기</ExternalLink>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="panel-stack">
          <Panel title="트렌딩 정보">
            <dl className="key-values">
              <div>
                <dt>{period.label} 예시 순위</dt>
                <dd>{rank ?? '순위 없음'}</dd>
              </div>
              <div>
                <dt>주요 언어</dt>
                <dd>{languageLabel(repository.language)}</dd>
              </div>
            </dl>
          </Panel>
          <Panel title="원본 자료">
            <div className="source-links">
              <ExternalLink href={url}>GitHub 저장소 열기</ExternalLink>
              <ExternalLink href={`${url}#readme`}>README 열기</ExternalLink>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
