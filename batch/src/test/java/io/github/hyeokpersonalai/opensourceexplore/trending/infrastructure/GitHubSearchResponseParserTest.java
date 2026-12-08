package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class GitHubSearchResponseParserTest {
    private final GitHubSearchResponseParser parser = new GitHubSearchResponseParser(50);

    @Test
    @DisplayName("저장소 필드를 읽고 선택 항목 누락을 빈 값으로 처리한다")
    void mapsRepositoryFieldsAndDefaultsMissingOptionalFields() {
        String annotated =
                repository(9, 250, "MIT")
                        .replace(
                                "\"license\"",
                                "\"language\":\"Go\",\"topics\":[\"docker\",\"cli\"],\"license\"");
        String missingOptionalFields = repository(10, 200, "GPL-3.0");

        assertThat(parser.parse(response(annotated, missingOptionalFields)))
                .containsExactly(
                        new TrendingCandidate(
                                9,
                                "acme/repo-9",
                                "https://github.com/acme/repo-9",
                                "Go",
                                List.of("docker", "cli"),
                                "MIT",
                                250),
                        new TrendingCandidate(
                                10,
                                "acme/repo-10",
                                "https://github.com/acme/repo-10",
                                "",
                                List.of(),
                                "GPL-3.0",
                                200));
    }

    @ParameterizedTest(name = "{0} 저장소는 후보에서 제외한다")
    @ValueSource(strings = {"archived", "private", "fork"})
    void excludesIneligibleRepositories(String flag) {
        String ineligible =
                repository(8, 200, "MIT")
                        .replace("\"" + flag + "\":false", "\"" + flag + "\":true");

        assertThat(parser.parse(response(ineligible))).isEmpty();
    }

    @Test
    @DisplayName("허용하지 않는 라이선스와 최소 스타 미달 항목을 제외한다")
    void excludesUnknownLicensesAndLowStarCounts() {
        assertThat(
                        parser.parse(
                                response(
                                        repository(7, 200, "NOASSERTION"),
                                        repository(8, 49, "MIT"))))
                .isEmpty();
    }

    @Test
    @DisplayName("중복 ID의 첫 항목과 검색 응답 순서를 유지한다")
    void keepsFirstOccurrenceAndSearchOrder() {
        List<TrendingCandidate> parsed =
                parser.parse(
                        response(
                                repository(8, 200, "MIT"),
                                repository(5, 180, "MIT"),
                                repository(8, 300, "MIT")));

        assertThat(parsed).extracting(TrendingCandidate::id).containsExactly(8L, 5L);
        assertThat(parsed.getFirst().stars()).isEqualTo(200);
    }

    @Test
    @DisplayName("정상 빈 응답은 빈 후보 목록으로 해석한다")
    void acceptsCompleteEmptyResponse() {
        assertThat(parser.parse(response())).isEmpty();
    }

    @Test
    @DisplayName("불완전 응답을 정상 빈 결과와 구분한다")
    void rejectsIncompleteResponse() {
        assertThatThrownBy(() ->
                        parser.parse(
                                """
                                {"incomplete_results":true,"items":[]}
                                """))
                .hasMessageContaining("incomplete");
    }

    @Test
    @DisplayName("items 배열이 없는 응답을 거부한다")
    void rejectsMissingItemArray() {
        assertThatThrownBy(() ->
                        parser.parse(
                                """
                                {"incomplete_results":false}
                                """))
                .hasMessageContaining("Unexpected GitHub repository search response");
    }

    @ParameterizedTest(name = "자격을 충족한 저장소의 {0} 값이 잘못되면 수집을 실패 처리한다")
    @CsvSource({
        "id, site-id",
        "stargazers_count, -1",
        "full_name, unknown",
        "html_url, https://example.com/acme/repo-9"
    })
    void reportsInvalidRequiredField(String field, String invalidValue) {
        String malformed =
                repository(9, 250, "MIT")
                        .replaceFirst(
                                "\"" + field + "\":(?:\"[^\"]*\"|[0-9]+)",
                                "\"" + field + "\":\"" + invalidValue + "\"");

        assertThatThrownBy(() -> parser.parse(response(malformed)))
                .hasMessage("Invalid GitHub repository field: " + field);
    }

    private String response(String... items) {
        return "{\"incomplete_results\":false,\"items\":[" + String.join(",", items) + "]}";
    }

    private String repository(long id, long stars, String license) {
        return """
        {"id":%d,"full_name":"acme/repo-%d","html_url":"https://github.com/acme/repo-%d",
         "private":false,"archived":false,"fork":false,"stargazers_count":%d,
         "license":{"spdx_id":"%s"}}
        """
                .formatted(id, id, id, stars, license);
    }
}
