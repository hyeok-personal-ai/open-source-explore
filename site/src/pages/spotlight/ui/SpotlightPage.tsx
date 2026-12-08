import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { pickSpotlight, spotlightCards, type SpotlightCard } from '../../../entities/spotlight';
import { EmptyState, PageHeading, Panel } from '../../../shared/ui';

const stages = ['기술', '탐색 유형', '저장소'] as const;
const categories = ['기술 자체', '관련 프로젝트', '관련 도구', '관련 트렌딩'];

export function SpotlightPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const request = state as { draw?: boolean; previousId?: string } | null;
  const [card, setCard] = useState<SpotlightCard | undefined>(() =>
    request?.draw ? pickSpotlight(spotlightCards, request.previousId) : undefined,
  );
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (!card) return;
    if (revealed === stages.length) {
      void navigate(`/spotlight/${card.id}`, { replace: true });
      return;
    }

    const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 360;
    const timer = window.setTimeout(() => setRevealed(revealed + 1), delay);
    return () => window.clearTimeout(timer);
  }, [card, navigate, revealed]);

  const values = card ? [card.technology, card.slot, card.repository] : [];
  const status = card
    ? `${stages[revealed] ?? '결과'} 공개 중 · ${revealed}/${stages.length}`
    : '기술 → 탐색 유형 → 저장소 순으로 공개해요.';

  return (
    <>
      <PageHeading
        title="기술 슬롯"
        description="기술과 저장소를 뽑아, 어떤 기능이 바뀌었는지 코드에서 살펴봐요."
      />
      {spotlightCards.length > 0 ? (
        <div className="detail-grid">
          <section className="panel slot-panel spotlight-machine">
            <header className="panel-heading">
              <h2>오늘의 탐색</h2>
              <span>{card ? '공개 중' : '뽑기 준비'}</span>
            </header>
            <dl className="reels">
              {stages.map((stage, index) => (
                <div key={stage} data-revealing={Boolean(card) && index === revealed}>
                  <dt>{stage}</dt>
                  <dd className="mono">{index < revealed ? values[index] : '—'}</dd>
                </div>
              ))}
            </dl>
            <p className="slot-progress" role="status">
              {status}
            </p>
            <button
              type="button"
              className="button button-slot"
              disabled={Boolean(card)}
              onClick={() => setCard(pickSpotlight(spotlightCards))}
            >
              {card ? '뽑는 중…' : '슬롯 뽑기'}
            </button>
          </section>
          <Panel title="어떤 저장소가 뽑히나요?">
            <p>기술을 고른 뒤, 그 기술의 생태계 안에서 탐색 유형과 저장소를 골라요.</p>
            <ul className="badge-list">
              {categories.map((category) => (
                <li className="badge" key={category}>
                  {category}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      ) : (
        <Panel>
          <EmptyState
            title="뽑을 저장소가 없어요"
            description="후보가 준비되는 동안 트렌딩을 둘러보세요."
            action={
              <Link className="button" to="/trending">
                트렌딩 보기
              </Link>
            }
          />
        </Panel>
      )}
    </>
  );
}
