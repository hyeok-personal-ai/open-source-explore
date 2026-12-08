package io.github.hyeokpersonalai.opensourceexplore.trending.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.trending.application.CollectTrendingHandler;
import io.github.hyeokpersonalai.opensourceexplore.trending.application.SummarizeTrendingHandler;
import io.github.hyeokpersonalai.opensourceexplore.trending.domain.TrendingQuery;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class TrendingJobConfig {

    @Bean
    Job trendingJob(
            JobRepository jobRepository,
            @Qualifier("collectTrendingStep") Step collectTrendingStep,
            @Qualifier("summarizeTrendingStep") Step summarizeTrendingStep) {
        return new JobBuilder("trendingJob", jobRepository)
                .start(collectTrendingStep)
                .next(summarizeTrendingStep)
                .build();
    }

    @Bean
    Step collectTrendingStep(BatchSteps steps, CollectTrendingHandler handler) {
        return steps.tasklet(
                "collectTrendingStep", parameters -> handler.handle(query(parameters)));
    }

    @Bean
    Step summarizeTrendingStep(BatchSteps steps, SummarizeTrendingHandler handler) {
        return steps.tasklet(
                "summarizeTrendingStep", parameters -> handler.handle(query(parameters)));
    }

    private TrendingQuery query(Map<String, Object> parameters) {
        String period =
                Objects.toString(parameters.get("period"), "weekly").toUpperCase(Locale.ROOT);
        String language = Objects.toString(parameters.get("language"), "all");
        String topic = Objects.toString(parameters.get("topic"), "all");
        return new TrendingQuery(TrendingQuery.Period.valueOf(period), language, topic);
    }
}
