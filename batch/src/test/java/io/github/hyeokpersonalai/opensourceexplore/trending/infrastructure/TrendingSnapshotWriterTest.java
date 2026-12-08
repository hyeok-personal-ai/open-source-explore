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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import tools.jackson.databind.json.JsonMapper;

class TrendingSnapshotWriterTest {
    @TempDir Path directory;

    @Test
    @DisplayName("공개 스냅샷을 지정된 경로에 JSON으로 발행한다")
    void publishesSnapshotAtThePublicJsonPath() {
        TrendingSnapshotWriter writer = new TrendingSnapshotWriter(directory.toString());
        TrendingSnapshot current = snapshot("2026-12-08T00:00:00Z", "2026-12-01");

        writer.write(current);

        Path file = directory.resolve("output/trending.json");
        TrendingSnapshot actual =
                JsonMapper.builder().build().readValue(file.toFile(), TrendingSnapshot.class);
        assertThat(actual).isEqualTo(current);
    }

    @Test
    @DisplayName("동일한 스냅샷을 다시 발행해도 기존 파일을 교체하지 않는다")
    void leavesThePublicFileUntouchedOnIdenticalRuns() throws Exception {
        TrendingSnapshotWriter writer = new TrendingSnapshotWriter(directory.toString());
        TrendingSnapshot current = snapshot("2026-12-08T00:00:00Z", "2026-12-01");
        writer.write(current);
        Path file = directory.resolve("output/trending.json");
        FileTime marker = FileTime.from(Instant.parse("2026-12-07T00:00:00Z"));
        Files.setLastModifiedTime(file, marker);

        writer.write(current);

        assertThat(Files.getLastModifiedTime(file)).isEqualTo(marker);
    }

    @Test
    @DisplayName("늦게 도착한 과거 관측은 최신 공개 스냅샷을 덮어쓰지 않는다")
    void retainsTheLatestSnapshotWhenAnOlderRunPublishes() {
        TrendingSnapshotWriter writer = new TrendingSnapshotWriter(directory.toString());
        TrendingSnapshot current = snapshot("2026-12-08T00:00:00Z", "2026-12-01");
        writer.write(current);

        writer.write(snapshot("2026-12-07T00:00:00Z", "2026-11-30"));

        Path file = directory.resolve("output/trending.json");
        TrendingSnapshot actual =
                JsonMapper.builder().build().readValue(file.toFile(), TrendingSnapshot.class);
        assertThat(actual).isEqualTo(current);
    }

    private TrendingSnapshot snapshot(String observedAt, String baseline) {
        TrendingRanking ranking =
                new TrendingRanking(
                        "weekly",
                        "all",
                        "ready",
                        observedAt,
                        baseline,
                        List.of(new TrendingEntry("1", 1, 12)));
        TrendingSnapshot.Repository repository =
                new TrendingSnapshot.Repository(
                        "tools/demo", "https://github.com/tools/demo", "Go", "MIT");
        return new TrendingSnapshot(
                1, "github-api-observed", List.of(ranking), Map.of("1", repository));
    }
}
