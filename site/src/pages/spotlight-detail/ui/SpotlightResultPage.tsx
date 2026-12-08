import { Link, useParams } from 'react-router';
import { spotlightCards } from '../../../entities/spotlight';
import { ExternalLink, MissingPage, PageHeading, Panel } from '../../../shared/ui';

export function SpotlightResultPage() {
  const { id } = useParams();
  const card = spotlightCards.find((candidate) => candidate.id === id);

  if (!card) return <MissingPage backTo="/spotlight" backLabel="기술 슬롯으로 돌아가기" />;

  return (
    <>
      <Link className="text-link back-link" to="/spotlight">
        기술 슬롯으로 돌아가기
      </Link>
      <PageHeading title={card.title} description={card.summary} />
      <section className="panel slot-panel spotlight-result">
        <header className="panel-heading">
          <h2>슬롯 결과</h2>
        </header>
        <dl className="reels">
          <div>
            <dt>기술</dt>
            <dd className="mono">{card.technology}</dd>
          </div>
          <div>
            <dt>탐색 유형</dt>
            <dd>{card.slot}</dd>
          </div>
          <div>
            <dt>저장소</dt>
            <dd className="mono">{card.repository}</dd>
          </div>
        </dl>
        <div className="actions">
          <Link
            className="button button-slot"
            to="/spotlight"
            state={{ draw: true, previousId: card.id }}
          >
            다시 뽑기
          </Link>
        </div>
      </section>
      <div className="detail-grid">
        <div className="panel-stack">
          <Panel title="업데이트 분석">
            <div className="before-after">
              <section>
                <h3>변경 전</h3>
                <p>{card.before}</p>
              </section>
              <section>
                <h3>변경 후</h3>
                <p>{card.after}</p>
              </section>
            </div>
            <div className="section-divider">
              <h3>코드 읽는 순서</h3>
              <p>{card.reading}</p>
            </div>
          </Panel>
          <Panel title="코드 읽기 미션">
            <p>{card.mission}</p>
            <ExternalLink href={card.answerUrl}>관련 코드나 문서에서 확인하기 ↗</ExternalLink>
          </Panel>
        </div>
        <Panel title="원본 자료">
          <div className="source-links">
            {card.sources.map((source) => (
              <ExternalLink href={source.url} key={source.url}>
                {source.label} ↗
              </ExternalLink>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
