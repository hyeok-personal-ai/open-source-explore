package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Path;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class TrendingObservationStoreTest {

    @TempDir Path directory;

    @Test
    void preservesTheFirstSuccessfulObservationOfTheUtcDayAcrossRuns() {
        var first =
                new TrendingObservationStore(directory.toString())
                        .collect(Instant.parse("2026-12-08T00:01:00Z"), List::of);
        var persisted = new TrendingObservationStore(directory.toString());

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
    void retainsThirtyOneUtcDatesAndDoesNotSaveFailedFetches() {
        var store = new TrendingObservationStore(directory.toString());
        store.collect(Instant.parse("2026-11-07T00:00:00Z"), List::of);
        store.collect(Instant.parse("2026-11-08T00:00:00Z"), List::of);
        store.collect(Instant.parse("2026-12-08T00:00:00Z"), List::of);

        assertThat(store.history().observations())
                .extracting("date")
                .containsExactly("2026-11-08", "2026-12-08");
        assertThatThrownBy(() ->
                        store.collect(
                                Instant.parse("2026-12-09T00:00:00Z"),
                                () -> {
                                    throw new IllegalStateException("API unavailable");
                                }))
                .hasMessage("API unavailable");
        assertThat(store.history().find(LocalDate.of(2026, 12, 9))).isEmpty();
        assertThat(store.history().observations()).hasSize(2);
    }
}
