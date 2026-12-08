package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

import java.time.Instant;
import java.util.List;

public record TrendingRanking(
        TrendingQuery query, Instant collectedAt, List<TrendingEntry> entries) {
    public TrendingRanking {
        entries = List.copyOf(entries);
    }
}
