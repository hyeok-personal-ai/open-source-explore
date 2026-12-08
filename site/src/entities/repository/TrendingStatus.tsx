import { EmptyState } from '../../shared/ui';
import { weeklyRanking } from './trendingSnapshot';
import type { TrendingState } from './useTrendingSnapshot';

export function TrendingStatus({ state, retry }: { state: TrendingState; retry: () => void }) {
  if (state.kind === 'loading') return <p role="status">트렌딩을 불러오는 중이에요.</p>;
  if (state.kind === 'error') {
    return (
      <EmptyState
        title="트렌딩을 불러오지 못했어요"
        description="배치에서 생성한 데이터가 있는지 확인한 뒤 다시 시도해 주세요."
        action={
          <button type="button" className="button" onClick={retry}>
            다시 시도
          </button>
        }
      />
    );
  }
  const ranking = weeklyRanking(state.snapshot);
  if (!ranking || ranking.status === 'collecting') {
    return (
      <EmptyState
        title="집계 중"
        description="7일 전과 비교할 수 있는 스타 관측을 기다리고 있어요."
      />
    );
  }
  if (!ranking.items.length) {
    return (
      <EmptyState
        title="스타가 증가한 저장소가 없어요"
        description="이번 주에 비교할 수 있는 관측 후보 중 스타가 순증가한 저장소가 없어요."
      />
    );
  }
  return null;
}
