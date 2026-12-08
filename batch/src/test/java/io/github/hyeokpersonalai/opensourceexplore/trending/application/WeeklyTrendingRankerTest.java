package io.github.hyeokpersonalai.opensourceexplore.trending.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingEntry;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingRanking;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingSnapshot;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class WeeklyTrendingRankerTest {
    private final WeeklyTrendingRanker ranker = new WeeklyTrendingRanker();

    @Test
    @DisplayName("누적 스타가 적어도 7일간 더 많이 증가한 저장소가 앞선다")
    void sortsByWeeklyIncreaseBeforeTotalStars() {
        TrendingObservation current = observe("2026-12-08", candidate(1, 500), candidate(2, 200));
        TrendingObservation baseline = observe("2026-12-01", candidate(1, 495), candidate(2, 170));

        TrendingRanking ranking = ranker.rank(current, Optional.of(baseline)).rankings().getFirst();

        assertThat(ranking.items())
                .containsExactly(new TrendingEntry("2", 1, 30), new TrendingEntry("1", 2, 5));
    }

    @Test
    @DisplayName("스타 증가량이 같으면 누적 스타 수와 저장소 ID로 순위를 정한다")
    void calculatesNetIncreaseAndBreaksTiesByTotalThenId() {
        TrendingObservation current =
                observe(
                        "2026-12-08",
                        candidate(3, 200),
                        candidate(2, 250),
                        candidate(1, 250),
                        candidate(4, 100),
                        candidate(5, 300));
        TrendingObservation baseline =
                observe(
                        "2026-12-01",
                        candidate(3, 190),
                        candidate(2, 240),
                        candidate(1, 240),
                        candidate(4, 130));

        TrendingSnapshot snapshot = ranker.rank(current, Optional.of(baseline));
        assertThat(snapshot.rankings().getFirst().status()).isEqualTo("ready");
        assertThat(snapshot.rankings().getFirst().items())
                .containsExactly(
                        new TrendingEntry("1", 1, 10),
                        new TrendingEntry("2", 2, 10),
                        new TrendingEntry("3", 3, 10));
        assertThat(snapshot.repositories().keySet()).containsExactly("1", "2", "3");
    }

    @Test
    @DisplayName("7일 전 관측이 없으면 데이터 수집 중으로 표시한다")
    void marksRankingAsCollectingWhenBaselineIsMissing() {
        TrendingObservation current = observe("2026-12-08", candidate(1, 100));

        TrendingRanking ranking = ranker.rank(current, Optional.empty()).rankings().getFirst();

        assertThat(ranking.status()).isEqualTo("collecting");
        assertThat(ranking.items()).isEmpty();
    }

    @Test
    @DisplayName("두 날짜 모두 관측된 저장소가 없으면 데이터 수집 중으로 표시한다")
    void marksRankingAsCollectingWhenNoRepositoriesOverlap() {
        TrendingObservation current = observe("2026-12-08", candidate(1, 100));
        TrendingObservation baseline = observe("2026-12-01", candidate(2, 90));

        TrendingRanking ranking = ranker.rank(current, Optional.of(baseline)).rankings().getFirst();

        assertThat(ranking.status()).isEqualTo("collecting");
        assertThat(ranking.items()).isEmpty();
    }

    @Test
    @DisplayName("비교할 수 있지만 스타가 증가한 저장소가 없으면 빈 순위를 발행한다")
    void returnsEmptyReadyRankingWhenNoRepositoriesGainStars() {
        TrendingObservation current = observe("2026-12-08", candidate(1, 100));
        TrendingObservation baseline = observe("2026-12-01", candidate(1, 120));

        TrendingRanking ranking = ranker.rank(current, Optional.of(baseline)).rankings().getFirst();

        assertThat(ranking.status()).isEqualTo("ready");
        assertThat(ranking.items()).isEmpty();
    }

    @Test
    @DisplayName("메타데이터에 없는 저장소를 참조하면 공개 스냅샷을 생성할 수 없다")
    void rejectsRankReferencesMissingFromRepositoryMetadata() {
        TrendingRanking ranking =
                new TrendingRanking(
                        "weekly",
                        "all",
                        "ready",
                        "2026-12-08T00:00:00Z",
                        "2026-12-01",
                        List.of(new TrendingEntry("99", 1, 7)));
        assertThatThrownBy(() ->
                        new TrendingSnapshot(1, "github-api-observed", List.of(ranking), Map.of()))
                .hasMessageContaining("reference");
    }

    private TrendingObservation observe(String date, TrendingCandidate... candidates) {
        return new TrendingObservation(date, date + "T00:00:00Z", List.of(candidates));
    }

    private TrendingCandidate candidate(long id, long stars) {
        return new TrendingCandidate(
                id,
                "example/repo-" + id,
                "https://github.com/example/repo-" + id,
                "Java",
                List.of(),
                "Apache-2.0",
                stars);
    }
}
