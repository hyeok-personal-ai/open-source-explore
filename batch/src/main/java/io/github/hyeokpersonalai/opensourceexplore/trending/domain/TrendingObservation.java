package io.github.hyeokpersonalai.opensourceexplore.trending.domain;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

public record TrendingObservation(
        String date, String observedAt, List<TrendingCandidate> candidates) {
    public TrendingObservation {
        candidates = List.copyOf(candidates);
        if (!date.equals(utcDate(Instant.parse(observedAt)).toString())) {
            throw new IllegalArgumentException(
                    "Observation timestamp does not belong to its UTC date");
        }
    }

    public static LocalDate utcDate(Instant instant) {
        return instant.atOffset(ZoneOffset.UTC).toLocalDate();
    }
}
