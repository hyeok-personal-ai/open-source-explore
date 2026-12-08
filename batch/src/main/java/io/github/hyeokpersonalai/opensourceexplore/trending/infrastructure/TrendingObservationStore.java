package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingObservation;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
public class TrendingObservationStore {
    private final JsonMapper json = JsonMapper.builder().build();
    private final Path file;

    public TrendingObservationStore(
            @Value("${trending.data-dir:local-data}") String dataDirectory) {
        file = Path.of(dataDirectory).toAbsolutePath().resolve("state/trending-observations.json");
    }

    /**
     * Serializes calls to this store before acquiring the file lock to avoid overlapping JVM locks.
     * The file lock protects the read, fetch, and write sequence across processes.
     */
    public synchronized TrendingObservation collect(
            Instant instant, Supplier<List<TrendingCandidate>> fetch) {
        LocalDate date = TrendingObservation.utcDate(instant);
        try {
            Files.createDirectories(file.getParent());
            try (FileChannel channel =
                            FileChannel.open(
                                    file.resolveSibling("trending-observations.lock"),
                                    StandardOpenOption.CREATE,
                                    StandardOpenOption.WRITE);
                    FileLock lock = channel.lock()) {
                ObservationHistory history = history();
                Optional<TrendingObservation> existing = history.find(date);
                if (existing.isPresent()) {
                    return existing.get();
                }
                TrendingObservation observation =
                        new TrendingObservation(date.toString(), instant.toString(), fetch.get());
                List<TrendingObservation> retained = new ArrayList<>(history.observations());
                retained.add(observation);
                retained.sort(Comparator.comparing(TrendingObservation::date));
                LocalDate cutoff = LocalDate.parse(retained.getLast().date()).minusDays(30);
                retained.removeIf(item -> item.date().compareTo(cutoff.toString()) < 0);
                write(new ObservationHistory(1, retained));
                return observation;
            }
        } catch (IOException failure) {
            throw new UncheckedIOException("Could not persist trending observations", failure);
        }
    }

    public ObservationHistory history() {
        if (Files.notExists(file)) {
            return new ObservationHistory(1, List.of());
        }
        return json.readValue(file.toFile(), ObservationHistory.class);
    }

    private void write(ObservationHistory history) throws IOException {
        Path temporary = Files.createTempFile(file.getParent(), ".trending-observations-", ".json");
        try {
            json.writerWithDefaultPrettyPrinter().writeValue(temporary.toFile(), history);
            // Readers can open either complete version while writers hold the separate lock file.
            Files.move(
                    temporary,
                    file,
                    StandardCopyOption.ATOMIC_MOVE,
                    StandardCopyOption.REPLACE_EXISTING);
        } finally {
            Files.deleteIfExists(temporary);
        }
    }

    public record ObservationHistory(int schemaVersion, List<TrendingObservation> observations) {
        public ObservationHistory {
            if (schemaVersion != 1) {
                throw new IllegalArgumentException(
                        "Unsupported trending observation schema version");
            }
            observations = List.copyOf(observations);
            if (observations.size()
                    != observations.stream().map(TrendingObservation::date).distinct().count()) {
                throw new IllegalArgumentException("Duplicate UTC dates in trending observations");
            }
        }

        public Optional<TrendingObservation> find(LocalDate date) {
            return observations.stream()
                    .filter(item -> item.date().equals(date.toString()))
                    .findFirst();
        }
    }
}
