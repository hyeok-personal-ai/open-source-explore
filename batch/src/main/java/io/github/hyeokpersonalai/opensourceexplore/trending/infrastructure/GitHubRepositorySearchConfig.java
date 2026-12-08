package io.github.hyeokpersonalai.opensourceexplore.trending.infrastructure;

import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class GitHubRepositorySearchConfig {

    @Bean(destroyMethod = "close")
    HttpClient trendingGitHubHttpClient() {
        return HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    }

    @Bean
    GitHubRepositorySearch gitHubRepositorySearch(
            @Qualifier("trendingGitHubHttpClient") HttpClient httpClient,
            @Value("${trending.github.token:${GITHUB_TOKEN:}}") String token,
            @Value("${trending.github.min-stars:50}") int minimumStars,
            @Value("${trending.github.candidate-limit:100}") int candidateLimit) {
        URI endpoint = URI.create("https://api.github.com/search/repositories");
        return new GitHubRepositorySearch(
                httpClient, endpoint, token, minimumStars, candidateLimit);
    }
}
