package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.URLDecoder;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class GitHubRepositorySearchTest {
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 8);
    private final AtomicReference<String> path = new AtomicReference<>();
    private HttpServer server;
    private GitHubRepositorySearch search;

    @BeforeEach
    void bindServer() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.start();
        URI endpoint =
                URI.create(
                        "http://127.0.0.1:"
                                + server.getAddress().getPort()
                                + "/search/repositories");
        search = new GitHubRepositorySearch(HttpClient.newHttpClient(), endpoint, "", 50, 100);
    }

    @AfterEach
    void stopServer() {
        server.stop(0);
    }

    @Test
    void searchesPublicCandidatesAndMapsOptionalFields() {
        respond(
                200,
                """
                {"incomplete_results":false,"items":[
                  {"id":9,"full_name":"acme/demo","html_url":"https://github.com/acme/demo",
                   "private":false,"archived":false,"fork":false,"stargazers_count":250,
                   "language":null,"license":{"spdx_id":"GPL-3.0"}},
                  {"id":8,"full_name":"acme/archived","private":false,"archived":true,"fork":false,
                   "license":{"spdx_id":"MIT"}},
                  {"id":7,"full_name":"acme/unknown","private":false,"archived":false,"fork":false,
                   "license":null},
                  {"id":6,"full_name":"acme/private","private":true,"archived":false,"fork":false,
                   "license":{"spdx_id":"MIT"}},
                  {"id":5,"full_name":"acme/fork","private":false,"archived":false,"fork":true,
                   "license":{"spdx_id":"MIT"}},
                  {"id":4,"full_name":"acme/topics","html_url":"https://github.com/acme/topics",
                   "private":false,"archived":false,"fork":false,"stargazers_count":90,
                   "language":"Go","topics":["docker","cli"],"license":{"spdx_id":"MIT"}}
                ]}
                """);
        var candidates = search.search(TODAY);

        assertThat(candidates).hasSize(2);
        assertThat(candidates.getFirst().id()).isEqualTo(9);
        assertThat(candidates.getFirst().stars()).isEqualTo(250);
        assertThat(candidates.getFirst().language()).isEmpty();
        assertThat(candidates.get(1).topics()).containsExactly("docker", "cli");
        assertThat(path.get())
                .contains(
                        "is:public archived:false fork:false stars:>=50 pushed:>=2026-11-08",
                        "sort=stars",
                        "per_page=100");
    }

    @Test
    void acceptsSuccessfulEmptySearch() {
        respond(
                200,
                """
                {"incomplete_results":false,"items":[]}
                """);
        assertThat(search.search(TODAY)).isEmpty();
    }

    @Test
    void rejectsIncompleteResponse() {
        respond(
                200,
                """
                {"incomplete_results":true,"items":[]}
                """);
        assertThatThrownBy(() -> search.search(TODAY)).hasMessageContaining("incomplete");
    }

    @Test
    void reportsHttpFailureWithoutUsingItsBodyAsCandidates() {
        respond(429, "{}");
        assertThatThrownBy(() -> search.search(TODAY))
                .hasMessageContaining("HTTP 429")
                .hasMessageContaining("Retry-After: 30");
    }

    private void respond(int status, String payload) {
        server.createContext(
                "/search/repositories",
                exchange -> {
                    try (exchange) {
                        path.set(
                                URLDecoder.decode(
                                        exchange.getRequestURI().getRawQuery(),
                                        StandardCharsets.UTF_8));
                        exchange.getResponseHeaders().set("Retry-After", "30");
                        byte[] bytes = payload.getBytes(StandardCharsets.UTF_8);
                        exchange.sendResponseHeaders(status, bytes.length);
                        exchange.getResponseBody().write(bytes);
                    }
                });
    }
}
