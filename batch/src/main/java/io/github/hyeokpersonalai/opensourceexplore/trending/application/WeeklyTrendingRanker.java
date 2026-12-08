package io.github.hyeokpersonalai.opensourceexplore.trending.application;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingEntry;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingRanking;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingSnapshot;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class WeeklyTrendingRanker {

    public TrendingSnapshot rank(
            TrendingObservation current, Optional<TrendingObservation> baseline) {
        LocalDate baselineDate = LocalDate.parse(current.date()).minusDays(7);
        Map<Long, TrendingCandidate> prior =
                baseline.filter(observation -> observation.date().equals(baselineDate.toString()))
                        .map(observation ->
                                observation.candidates().stream()
                                        .collect(
                                                Collectors.toMap(
                                                        TrendingCandidate::id,
                                                        Function.identity())))
                        .orElseGet(Map::of);

        var comparable =
                current.candidates().stream()
                        .filter(candidate -> prior.containsKey(candidate.id()))
                        .map(candidate ->
                                new Change(
                                        candidate,
                                        candidate.stars() - prior.get(candidate.id()).stars()))
                        .toList();
        var increasing =
                comparable.stream()
                        .filter(change -> change.increase() > 0)
                        .sorted(
                                Comparator.comparingLong(Change::increase)
                                        .reversed()
                                        .thenComparing(
                                                Comparator.comparingLong((Change change) ->
                                                                change.candidate().stars())
                                                        .reversed())
                                        .thenComparingLong(change -> change.candidate().id()))
                        .toList();

        var items = new ArrayList<TrendingEntry>();
        var repositories = new LinkedHashMap<String, TrendingSnapshot.Repository>();
        for (Change change : increasing) {
            TrendingCandidate candidate = change.candidate();
            String id = Long.toString(candidate.id());
            items.add(new TrendingEntry(id, items.size() + 1, change.increase()));
            repositories.put(
                    id,
                    new TrendingSnapshot.Repository(
                            candidate.fullName(),
                            candidate.url(),
                            candidate.language(),
                            candidate.license()));
        }

        var weekly =
                new TrendingRanking(
                        "weekly",
                        "all",
                        comparable.isEmpty() ? "collecting" : "ready",
                        current.observedAt(),
                        baselineDate.toString(),
                        items);
        return new TrendingSnapshot(1, "github-api-observed", List.of(weekly), repositories);
    }

    private record Change(TrendingCandidate candidate, long increase) {}
}
