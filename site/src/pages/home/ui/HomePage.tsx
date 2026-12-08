import { Link } from 'react-router';
import { contributions, contributionPath } from '../../../entities/contribution';
import { TrendingStatus } from '../../../entities/repository/TrendingStatus';
import { weeklyRanking } from '../../../entities/repository/trendingSnapshot';
import { useTrendingSnapshot } from '../../../entities/repository/useTrendingSnapshot';
import { spotlightCards } from '../../../entities/spotlight';
import { studyGuides } from '../../../entities/study';
import { ExternalLink, PageHeading, Panel } from '../../../shared/ui';

export function HomePage() {
  const { state, retry } = useTrendingSnapshot();
  const snapshot = state.kind === 'snapshot' ? state.snapshot : undefined;
  const ranking = snapshot ? weeklyRanking(snapshot) : undefined;
  const spotlight = spotlightCards[0];

  return (
    <>
      <PageHeading
        title="오픈소스 탐색기"
        description="요즘 뜨는 프로젝트를 발견하고, 궁금한 변화는 코드까지 따라가 보세요."
      />
      <div className="home-top">
        <Panel title="이번 주 트렌딩" aside="오픈소스 탐색기 자체 순위">
          {snapshot && ranking?.status === 'ready' && ranking.items.length > 0 ? (
            <ol className="preview-ranks">
              {ranking.items.slice(0, 4).map((item) => {
                const repository = snapshot.repositories[item.repositoryId];
                return (
                  <li key={item.repositoryId}>
                    <span className="rank mono">{String(item.rank).padStart(2, '0')}</span>
                    <div className="preview-text">
                      <Link className="mono item-title" to={`/trending/${repository.fullName}`}>
                        {repository.fullName}
                      </Link>
                      <p>7일간 스타 +{item.netStarsChange.toLocaleString('ko-KR')}</p>
                    </div>
                    <span className="meta mono">{repository.primaryLanguage || '—'}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <TrendingStatus state={state} retry={retry} />
          )}
          <Link className="text-link panel-more" to="/trending">
            Top 10 전체 보기
          </Link>
        </Panel>
        <section className="panel slot-panel home-slot">
          <header className="panel-heading">
            <h2>기술 슬롯</h2>
            <span>예시 결과</span>
          </header>
          <p>저장소 하나를 뽑아 핵심 업데이트를 살펴봐요.</p>
          <dl className="reels">
            <div>
              <dt>기술</dt>
              <dd>{spotlight.technology}</dd>
            </div>
            <div>
              <dt>유형</dt>
              <dd>{spotlight.slot}</dd>
            </div>
            <div>
              <dt>저장소</dt>
              <dd>{spotlight.repository}</dd>
            </div>
          </dl>
          <div className="slot-preview-copy">
            <h3>{spotlight.title}</h3>
            <p>{spotlight.summary}</p>
          </div>
          <div className="actions">
            <Link className="button button-slot" to="/spotlight" state={{ draw: true }}>
              슬롯 뽑기
            </Link>
            <Link className="slot-link" to={`/spotlight/${spotlight.id}`}>
              업데이트 읽기
            </Link>
          </div>
          <div className="slot-sources">
            <span>원본 자료</span>
            {[spotlight.sources[0], spotlight.sources[2], spotlight.sources[3]].map((source) => (
              <ExternalLink key={source.url} className="slot-link" href={source.url}>
                {source.label}
              </ExternalLink>
            ))}
          </div>
        </section>
      </div>
      <div className="home-bottom">
        <Panel title="기여할 이슈" aside="GitHub 상태 확인">
          <ul className="preview-items">
            {contributions.slice(0, 2).map((item) => (
              <li key={item.issueNumber}>
                <div className="preview-text">
                  <span className="repo-caption mono">
                    {item.repository} #{item.issueNumber}
                  </span>
                  <Link className="item-title" to={contributionPath(item)}>
                    {item.title}
                  </Link>
                </div>
                <span className="badge badge-status">
                  {item.assignee ? '담당자 있음' : '미할당'}
                </span>
              </li>
            ))}
          </ul>
          <Link className="text-link panel-more" to="/contributions">
            기여 후보 전체 보기
          </Link>
        </Panel>
        <Panel title="오픈소스 코드 읽기" aside="직접 고른 저장소">
          <ul className="preview-items">
            {studyGuides.slice(0, 2).map((guide) => (
              <li key={guide.id}>
                <div className="preview-text">
                  <span className="repo-caption mono">{guide.repository}</span>
                  <Link className="item-title" to={`/study/${guide.id}`}>
                    {guide.question}
                  </Link>
                </div>
                <span className="badge badge-status">{guide.category}</span>
              </li>
            ))}
          </ul>
          <Link className="text-link panel-more" to="/study">
            읽기 목록 전체 보기
          </Link>
        </Panel>
      </div>
    </>
  );
}
