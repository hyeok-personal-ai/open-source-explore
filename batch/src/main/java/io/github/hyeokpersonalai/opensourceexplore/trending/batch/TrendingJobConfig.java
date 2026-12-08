package io.github.hyeokpersonalai.opensourceexplore.trending.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.trending.application.CollectTrendingHandler;
import io.github.hyeokpersonalai.opensourceexplore.trending.application.PublishTrendingHandler;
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
            @Qualifier("publishTrendingStep") Step publishTrendingStep) {
        return new JobBuilder("trendingJob", jobRepository)
                .start(collectTrendingStep)
                .next(publishTrendingStep)
                .build();
    }

    @Bean
    Step collectTrendingStep(BatchSteps steps, CollectTrendingHandler handler) {
        return steps.tasklet("collectTrendingStep", handler::handle);
    }

    @Bean
    Step publishTrendingStep(BatchSteps steps, PublishTrendingHandler handler) {
        return steps.tasklet("publishTrendingStep", handler::handle);
    }
}
