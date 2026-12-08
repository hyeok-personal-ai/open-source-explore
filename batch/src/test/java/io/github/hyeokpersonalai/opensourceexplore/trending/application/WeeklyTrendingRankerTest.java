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
import org.junit.jupiter.api.Test;

class WeeklyTrendingRankerTest {
    private final WeeklyTrendingRanker ranker = new WeeklyTrendingRanker();

    @Test
    void calculatesNetIncreaseAndBreaksTiesByTotalThenId() {
        var current =
                observe(
                        "2026-12-08",
                        candidate(3, 200),
                        candidate(2, 250),
                        candidate(1, 250),
                        candidate(4, 100),
                        candidate(5, 300));
        var baseline =
                observe(
                        "2026-12-01",
                        candidate(3, 190),
                        candidate(2, 240),
                        candidate(1, 240),
                        candidate(4, 130));

        var snapshot = ranker.rank(current, Optional.of(baseline));
        assertThat(snapshot.rankings().getFirst().status()).isEqualTo("ready");
        assertThat(snapshot.rankings().getFirst().items())
                .containsExactly(
                        new TrendingEntry("1", 1, 10),
                        new TrendingEntry("2", 2, 10),
                        new TrendingEntry("3", 3, 10));
        assertThat(snapshot.repositories().keySet()).containsExactly("1", "2", "3");
    }

    @Test
    void distinguishesMissingObservationsFromAReadyEmptyRanking() {
        var current = observe("2026-12-08", candidate(1, 100));

        assertThat(ranker.rank(current, Optional.empty()).rankings().getFirst().status())
                .isEqualTo("collecting");
        var unrelated = observe("2026-12-01", candidate(2, 90));
        assertThat(ranker.rank(current, Optional.of(unrelated)).rankings().getFirst().status())
                .isEqualTo("collecting");

        var declining = observe("2026-12-01", candidate(1, 120));
        var ready = ranker.rank(current, Optional.of(declining)).rankings().getFirst();
        assertThat(ready.status()).isEqualTo("ready");
        assertThat(ready.items()).isEmpty();
    }

    @Test
    void checksEveryRankReferenceBeforePublishing() {
        var ranking =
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
