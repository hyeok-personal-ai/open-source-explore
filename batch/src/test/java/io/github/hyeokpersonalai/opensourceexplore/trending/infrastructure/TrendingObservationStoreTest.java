package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class TrendingObservationStoreTest {

    @TempDir Path directory;

    @Test
    @DisplayName("같은 UTC 날짜에 다시 실행하면 첫 성공 관측을 재사용한다")
    void preservesTheFirstSuccessfulObservationOfTheUtcDayAcrossRuns() {
        TrendingObservation first =
                new TrendingObservationStore(directory.toString())
                        .collect(Instant.parse("2026-12-08T00:01:00Z"), List::of);
        TrendingObservationStore persisted = new TrendingObservationStore(directory.toString());

        assertThat(
                        persisted.collect(
                                Instant.parse("2026-12-08T23:59:00Z"),
                                () -> {
                                    throw new AssertionError(
                                            "A successful observation already exists");
                                }))
                .isEqualTo(first);
        assertThat(persisted.history().observations()).containsExactly(first);
    }

    @Test
    @DisplayName("최신 UTC 날짜를 기준으로 30일 전까지 관측 기록을 보관한다")
    void retainsObservationsWithinThirtyDaysOfLatestDate() {
        TrendingObservationStore store = new TrendingObservationStore(directory.toString());
        store.collect(Instant.parse("2026-11-07T00:00:00Z"), List::of);
        store.collect(Instant.parse("2026-11-08T00:00:00Z"), List::of);
        store.collect(Instant.parse("2026-12-08T00:00:00Z"), List::of);

        assertThat(store.history().observations())
                .extracting(TrendingObservation::date)
                .containsExactly("2026-11-08", "2026-12-08");
    }

    @Test
    @DisplayName("수집에 실패하면 기존 기록을 보존하고 같은 날짜에 다시 시도할 수 있다")
    void preservesHistoryAfterFailureAndAllowsRetry() {
        TrendingObservationStore store = new TrendingObservationStore(directory.toString());
        TrendingObservation first = store.collect(Instant.parse("2026-12-08T00:00:00Z"), List::of);
        Instant nextDay = Instant.parse("2026-12-09T00:00:00Z");

        assertThatThrownBy(() ->
                        store.collect(
                                nextDay,
                                () -> {
                                    throw new IllegalStateException("API unavailable");
                                }))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("API unavailable");
        assertThat(store.history().observations()).containsExactly(first);

        TrendingObservation retried = store.collect(nextDay.plusSeconds(60), List::of);
        assertThat(store.history().observations()).containsExactly(first, retried);
    }
}
