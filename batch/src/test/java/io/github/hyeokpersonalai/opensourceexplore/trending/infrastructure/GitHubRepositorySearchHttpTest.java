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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GitHubRepositorySearchHttpTest {
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 8);
    private final AtomicReference<String> query = new AtomicReference<>();
    private HttpServer server;
    private HttpClient client;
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
        client = HttpClient.newHttpClient();
        search = new GitHubRepositorySearch(client, endpoint, "", 50, 100);
    }

    @AfterEach
    void releaseHttpResources() {
        client.close();
        server.stop(0);
    }

    @Test
    @DisplayName("검색 요청에 공개 저장소 조건, 활동 기준일과 페이지 크기를 보낸다")
    void sendsSearchQualifiersAndPagination() {
        respond(
                200,
                """
                {"incomplete_results":false,"items":[]}
                """);

        assertThat(search.search(TODAY)).isEmpty();
        assertThat(query.get())
                .contains(
                        "q=is:public archived:false fork:false stars:>=50 pushed:>=2026-11-08",
                        "sort=stars",
                        "order=desc",
                        "per_page=100");
    }

    @Test
    @DisplayName("HTTP 429에서는 정상처럼 보이는 본문 대신 상태 코드와 Retry-After를 전달한다")
    void reportsHttpFailureBeforeParsingItsBody() {
        respond(
                429,
                """
                {"incomplete_results":false,"items":[]}
                """);

        assertThatThrownBy(() -> search.search(TODAY))
                .hasMessageContaining("HTTP 429")
                .hasMessageContaining("Retry-After: 30");
    }

    private void respond(int status, String payload) {
        server.createContext(
                "/search/repositories",
                exchange -> {
                    try (exchange) {
                        query.set(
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
