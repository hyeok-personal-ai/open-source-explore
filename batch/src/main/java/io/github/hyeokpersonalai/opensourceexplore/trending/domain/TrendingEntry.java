package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

public record TrendingEntry(String repositoryId, int rank, long netStarsChange) {
    public TrendingEntry {
        if (repositoryId.isBlank() || rank < 1 || netStarsChange < 1) {
            throw new IllegalArgumentException(
                    "Invalid trending rank, repository or star increase");
        }
    }
}
