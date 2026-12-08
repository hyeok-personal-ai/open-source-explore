package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public record TrendingSnapshot(
        int schemaVersion,
        String source,
        List<TrendingRanking> rankings,
        Map<String, Repository> repositories) {
    public TrendingSnapshot {
        if (schemaVersion != 1 || !"github-api-observed".equals(source)) {
            throw new IllegalArgumentException("Unsupported trending snapshot");
        }
        rankings = List.copyOf(rankings);
        repositories = Collections.unmodifiableMap(new LinkedHashMap<>(repositories));
        var rankingKeys = new HashSet<List<String>>();
        for (TrendingRanking ranking : rankings) {
            if (!rankingKeys.add(List.of(ranking.period(), ranking.language()))) {
                throw new IllegalArgumentException("Duplicate trending ranking");
            }
            var seenIds = new HashSet<String>();
            int nextRank = 1;
            for (TrendingEntry item : ranking.items()) {
                if (item.rank() != nextRank++
                        || !seenIds.add(item.repositoryId())
                        || !repositories.containsKey(item.repositoryId())) {
                    throw new IllegalArgumentException(
                            "Invalid trending ranking reference or order");
                }
            }
        }
    }

    public record Repository(String fullName, String url, String primaryLanguage, String license) {}
}
