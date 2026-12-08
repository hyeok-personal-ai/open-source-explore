package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingSnapshot;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

@Component
public class TrendingSnapshotWriter {
    private final JsonMapper json = JsonMapper.builder().build();
    private final Path file;

    public TrendingSnapshotWriter(@Value("${trending.data-dir:local-data}") String dataDirectory) {
        file = Path.of(dataDirectory).toAbsolutePath().resolve("output/trending.json");
    }

    /**
     * Serializes writes on this instance before taking the cross-process lock. The lock covers both
     * the freshness check and replacement so a late run cannot overwrite newer data.
     */
    public synchronized void write(TrendingSnapshot snapshot) {
        try {
            Files.createDirectories(file.getParent());
            try (FileChannel channel =
                            FileChannel.open(
                                    file.resolveSibling("trending.lock"),
                                    StandardOpenOption.CREATE,
                                    StandardOpenOption.WRITE);
                    FileLock lock = channel.lock()) {
                if (Files.exists(file)) {
                    TrendingSnapshot existing =
                            json.readValue(file.toFile(), TrendingSnapshot.class);
                    if (existing.equals(snapshot)
                            || observedAt(existing).isAfter(observedAt(snapshot))) {
                        return;
                    }
                }
                Path temporary = Files.createTempFile(file.getParent(), ".trending-", ".json");
                try {
                    json.writerWithDefaultPrettyPrinter().writeValue(temporary.toFile(), snapshot);
                    // A separate lock file keeps the lock valid while replacing the public JSON.
                    Files.move(
                            temporary,
                            file,
                            StandardCopyOption.ATOMIC_MOVE,
                            StandardCopyOption.REPLACE_EXISTING);
                } finally {
                    Files.deleteIfExists(temporary);
                }
            }
        } catch (IOException failure) {
            throw new UncheckedIOException("Could not publish trending.json", failure);
        }
    }

    private Instant observedAt(TrendingSnapshot snapshot) {
        return Instant.parse(snapshot.rankings().getFirst().observedAt());
    }
}
