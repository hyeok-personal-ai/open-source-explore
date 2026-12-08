package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

public class GitHubRepositorySearch {
    private final GitHubSearchResponseParser parser;
    private final HttpClient http;
    private final URI endpoint;
    private final String token;
    private final int minStars;
    private final int limit;

    GitHubRepositorySearch(HttpClient http, URI endpoint, String token, int minStars, int limit) {
        if (minStars < 0 || limit < 1 || limit > 100) {
            throw new IllegalArgumentException(
                    "GitHub candidate limit must be 1–100 and min-stars nonnegative");
        }
        this.http = http;
        this.endpoint = endpoint;
        this.token = token;
        this.minStars = minStars;
        this.limit = limit;
        this.parser = new GitHubSearchResponseParser(minStars);
    }

    public List<TrendingCandidate> search(LocalDate observationDate) {
        String query =
                "is:public archived:false fork:false stars:>="
                        + minStars
                        + " pushed:>="
                        + observationDate.minusDays(30);
        URI uri =
                URI.create(
                        endpoint
                                + "?q="
                                + URLEncoder.encode(query, StandardCharsets.UTF_8)
                                + "&sort=stars&order=desc&per_page="
                                + limit);
        HttpRequest.Builder request =
                HttpRequest.newBuilder(uri)
                        .timeout(Duration.ofSeconds(15))
                        .header("Accept", "application/vnd.github+json")
                        .header("X-GitHub-Api-Version", "2026-03-10")
                        .header("User-Agent", "open-source-explore")
                        .GET();
        if (!token.isBlank()) {
            request.header("Authorization", "Bearer " + token);
        }
        HttpResponse<String> response = sendRequest(request.build());
        if (response.statusCode() != 200) {
            String retryAfter =
                    response.headers()
                            .firstValue("Retry-After")
                            .map(value -> " (Retry-After: " + value + ")")
                            .orElse("");
            throw new IllegalStateException(
                    "GitHub repository search returned HTTP " + response.statusCode() + retryAfter);
        }
        return parser.parse(response.body());
    }

    private HttpResponse<String> sendRequest(HttpRequest request) {
        try {
            return http.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("GitHub repository search interrupted", interrupted);
        } catch (IOException failure) {
            throw new IllegalStateException("GitHub repository search failed", failure);
        }
    }
}
