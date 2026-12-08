package io.github.hyeokpersonalai.opensourceexplore.trending.application;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure.GitHubRepositorySearch;
import io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure.TrendingObservationStore;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class CollectTrendingHandler {
    private static final Logger log = LoggerFactory.getLogger(CollectTrendingHandler.class);
    private final GitHubRepositorySearch source;
    private final TrendingObservationStore store;

    public CollectTrendingHandler(GitHubRepositorySearch source, TrendingObservationStore store) {
        this.source = source;
        this.store = store;
    }

    public void handle() {
        Instant now = Instant.now();
        TrendingObservation observation =
                store.collect(now, () -> source.search(TrendingObservation.utcDate(now)));
        log.info(
                "Trending observation for {} contains {} candidates; observed at {}",
                observation.date(),
                observation.candidates().size(),
                observation.observedAt());
    }
}
