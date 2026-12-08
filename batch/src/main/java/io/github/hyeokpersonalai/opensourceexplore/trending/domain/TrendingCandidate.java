package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

import java.util.List;

public record TrendingCandidate(
        long id,
        String fullName,
        String url,
        String language,
        List<String> topics,
        String license,
        long stars) {
    public TrendingCandidate {
        topics = List.copyOf(topics);
    }
}
