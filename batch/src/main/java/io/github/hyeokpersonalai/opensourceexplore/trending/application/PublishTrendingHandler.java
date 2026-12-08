package io.github.hyeokpersonalai.opensourceexplore.trending.application;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure.TrendingObservationStore;
import io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure.TrendingSnapshotWriter;
import java.time.LocalDate;
import java.util.Comparator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class PublishTrendingHandler {
    private static final Logger log = LoggerFactory.getLogger(PublishTrendingHandler.class);
    private final TrendingObservationStore store;
    private final WeeklyTrendingRanker ranker;
    private final TrendingSnapshotWriter output;

    public PublishTrendingHandler(
            TrendingObservationStore store,
            WeeklyTrendingRanker ranker,
            TrendingSnapshotWriter output) {
        this.store = store;
        this.ranker = ranker;
        this.output = output;
    }

    public void handle() {
        var history = store.history();
        var current =
                history.observations().stream()
                        .max(Comparator.comparing(TrendingObservation::date))
                        .orElseThrow(() ->
                                new IllegalStateException(
                                        "No successful trending observations found"));
        var baseline = history.find(LocalDate.parse(current.date()).minusDays(7));
        var snapshot = ranker.rank(current, baseline);
        output.write(snapshot);
        var weekly = snapshot.rankings().getFirst();
        log.info(
                "Published weekly trending status={}, items={}, baseline={}",
                weekly.status(),
                weekly.items().size(),
                weekly.baselineDate());
    }
}
