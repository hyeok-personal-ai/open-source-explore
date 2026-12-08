package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingCandidate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

final class GitHubSearchResponseParser {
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
    private final int minimumStars;

    GitHubSearchResponseParser(int minimumStars) {
        this.minimumStars = minimumStars;
    }

    List<TrendingCandidate> parse(String body) {
        JsonNode items = completeItems(json.readTree(body));
        Map<Long, TrendingCandidate> candidates = new LinkedHashMap<>();
        for (JsonNode item : items) {
            String license = item.path("license").path("spdx_id").asString("");
            if (isEligible(item, license)) {
                TrendingCandidate candidate = readCandidate(item, license);
                if (candidate.stars() >= minimumStars) {
                    candidates.putIfAbsent(candidate.id(), candidate);
                }
            }
        }
        return List.copyOf(candidates.values());
    }

    private JsonNode completeItems(JsonNode result) {
        JsonNode incomplete = result.path("incomplete_results");
        JsonNode items = result.path("items");
        if (!incomplete.isBoolean() || !items.isArray()) {
            throw new IllegalStateException("Unexpected GitHub repository search response");
        }
        if (incomplete.asBoolean()) {
            throw new IllegalStateException("GitHub repository search returned incomplete results");
        }
        return items;
    }

    private boolean isEligible(JsonNode item, String license) {
        return LICENSES.contains(license)
                && !item.path("private").asBoolean(true)
                && !item.path("archived").asBoolean(true)
                && !item.path("fork").asBoolean(true);
    }

    private TrendingCandidate readCandidate(JsonNode item, String license) {
        long id = requiredInteger(item, "id", 1);
        long stars = requiredInteger(item, "stargazers_count", 0);
        String name = item.path("full_name").asString("");
        if (!REPOSITORY_NAME.matcher(name).matches()) {
            throw new IllegalStateException("Invalid GitHub repository field: full_name");
        }
        String url = item.path("html_url").asString("");
        if (!url.equals(GITHUB + name)) {
            throw new IllegalStateException("Invalid GitHub repository field: html_url");
        }
        List<String> topics =
                item.path("topics")
                        .valueStream()
                        .filter(JsonNode::isString)
                        .map(JsonNode::asString)
                        .toList();
        return new TrendingCandidate(
                id, name, url, item.path("language").asString(""), topics, license, stars);
    }

    private long requiredInteger(JsonNode item, String field, long minimum) {
        JsonNode value = item.path(field);
        if (!value.isIntegralNumber() || !value.canConvertToLong() || value.asLong() < minimum) {
            throw new IllegalStateException("Invalid GitHub repository field: " + field);
        }
        return value.asLong();
    }
}
