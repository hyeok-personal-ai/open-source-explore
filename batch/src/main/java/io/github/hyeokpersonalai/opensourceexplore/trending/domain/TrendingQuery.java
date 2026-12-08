package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

public record TrendingQuery(Period period, String language, String topic) {

    public enum Period {
        DAILY,
        WEEKLY,
        MONTHLY
    }
}
