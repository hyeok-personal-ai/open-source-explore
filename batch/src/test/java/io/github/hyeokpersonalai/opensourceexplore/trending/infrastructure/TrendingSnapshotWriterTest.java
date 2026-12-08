package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingEntry;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingRanking;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingSnapshot;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.FileTime;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import tools.jackson.databind.json.JsonMapper;

class TrendingSnapshotWriterTest {
    @TempDir Path directory;

    @Test
    void writesPublicDataAndKeepsTheFileOnUnchangedOrOlderRuns() throws Exception {
        var writer = new TrendingSnapshotWriter(directory.toString());
        var current = snapshot("2026-12-08T00:00:00Z", "2026-12-01");
        writer.write(current);
        Path file = directory.resolve("output/trending.json");
        var actual = JsonMapper.builder().build().readValue(file.toFile(), TrendingSnapshot.class);
        assertThat(actual).isEqualTo(current);

        var marker = FileTime.from(Instant.parse("2026-12-07T00:00:00Z"));
        Files.setLastModifiedTime(file, marker);
        writer.write(current);
        writer.write(snapshot("2026-12-07T00:00:00Z", "2026-11-30"));
        assertThat(Files.getLastModifiedTime(file)).isEqualTo(marker);
    }

    private TrendingSnapshot snapshot(String observedAt, String baseline) {
        var ranking =
                new TrendingRanking(
                        "weekly",
                        "all",
                        "ready",
                        observedAt,
                        baseline,
                        List.of(new TrendingEntry("1", 1, 12)));
        var repository =
                new TrendingSnapshot.Repository(
                        "tools/demo", "https://github.com/tools/demo", "Go", "MIT");
        return new TrendingSnapshot(
                1, "github-api-observed", List.of(ranking), Map.of("1", repository));
    }
}
