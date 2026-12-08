package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

import java.util.List;

public record TrendingRanking(
        String period,
        String language,
        String status,
        String observedAt,
        String baselineDate,
        List<TrendingEntry> items) {
    public TrendingRanking {
        items = List.copyOf(items);
        if (!List.of("collecting", "ready").contains(status)
                || (status.equals("collecting") && !items.isEmpty())) {
            throw new IllegalArgumentException("Invalid trending ranking status");
        }
    }
}
