package io.github.hyeokpersonalai.opensourceexplore.trending.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.trending.application.CollectTrendingHandler;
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
            @Qualifier("collectTrendingStep") Step collectTrendingStep) {
        return new JobBuilder("trendingJob", jobRepository).start(collectTrendingStep).build();
    }

    @Bean
    Step collectTrendingStep(BatchSteps steps, CollectTrendingHandler handler) {
        return steps.tasklet("collectTrendingStep", handler::handle);
    }
}
