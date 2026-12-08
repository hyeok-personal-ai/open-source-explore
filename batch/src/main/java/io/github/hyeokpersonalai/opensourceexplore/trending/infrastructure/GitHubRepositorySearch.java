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
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Component
public class GitHubRepositorySearch {
    private static final URI ENDPOINT = URI.create("https://api.github.com/search/repositories");
    private static final String GITHUB = "https://github.com/";
    private static final Pattern REPOSITORY_NAME = Pattern.compile("[A-Za-z0-9-]+/[A-Za-z0-9_.-]+");
    private static final Set<String> LICENSES =
            Set.of(
                    "MIT",
                    "Apache-2.0",
                    "BSD-2-Clause",
                    "BSD-3-Clause",
                    "MPL-2.0",
                    "GPL-2.0",
                    "GPL-2.0-only",
                    "GPL-2.0-or-later",
                    "GPL-3.0",
                    "GPL-3.0-only",
                    "GPL-3.0-or-later",
                    "LGPL-2.1",
                    "LGPL-2.1-only",
                    "LGPL-2.1-or-later",
                    "LGPL-3.0",
                    "LGPL-3.0-only",
                    "LGPL-3.0-or-later",
                    "AGPL-3.0",
                    "AGPL-3.0-only",
                    "AGPL-3.0-or-later");
    private final JsonMapper json = JsonMapper.builder().build();
    private final HttpClient http;
    private final URI endpoint;
    private final String token;
    private final int minStars;
    private final int limit;

    @Autowired
    public GitHubRepositorySearch(
            @Value("${trending.github.token:${GITHUB_TOKEN:}}") String token,
            @Value("${trending.github.min-stars:50}") int minStars,
            @Value("${trending.github.candidate-limit:100}") int limit) {
        this(
                HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build(),
                ENDPOINT,
                token,
                minStars,
                limit);
    }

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
        HttpResponse<String> response;
        try {
            response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("GitHub repository search interrupted", interrupted);
        } catch (IOException failure) {
            throw new IllegalStateException("GitHub repository search failed", failure);
        }
        if (response.statusCode() != 200) {
            String retryAfter =
                    response.headers()
                            .firstValue("Retry-After")
                            .map(value -> " (Retry-After: " + value + ")")
                            .orElse("");
            throw new IllegalStateException(
                    "GitHub repository search returned HTTP " + response.statusCode() + retryAfter);
        }
        return readCandidates(response.body());
    }

    private List<TrendingCandidate> readCandidates(String body) {
        JsonNode result = json.readTree(body);
        JsonNode incomplete = result.path("incomplete_results");
        JsonNode items = result.path("items");
        if (!incomplete.isBoolean() || !items.isArray()) {
            throw new IllegalStateException("Unexpected GitHub repository search response");
        }
        if (incomplete.asBoolean()) {
            throw new IllegalStateException("GitHub repository search returned incomplete results");
        }

        var candidates = new LinkedHashMap<Long, TrendingCandidate>();
        for (JsonNode item : items) {
            String license = item.path("license").path("spdx_id").asString("");
            if (!LICENSES.contains(license)
                    || item.path("private").asBoolean(true)
                    || item.path("archived").asBoolean(true)
                    || item.path("fork").asBoolean(true)) {
                continue;
            }
            long id = item.path("id").asLong(-1);
            long stars = item.path("stargazers_count").asLong(-1);
            String name = item.path("full_name").asString("");
            String url = item.path("html_url").asString("");
            if (id <= 0
                    || stars < 0
                    || !REPOSITORY_NAME.matcher(name).matches()
                    || !url.equals(GITHUB + name)) {
                throw new IllegalStateException("Invalid public GitHub repository metadata");
            }
            if (stars >= minStars) {
                List<String> topics =
                        item.path("topics")
                                .valueStream()
                                .filter(JsonNode::isString)
                                .map(JsonNode::asString)
                                .toList();
                candidates.putIfAbsent(
                        id,
                        new TrendingCandidate(
                                id,
                                name,
                                url,
                                item.path("language").asString(""),
                                topics,
                                license,
                                stars));
            }
        }
        return List.copyOf(candidates.values());
    }
}
