package io.github.hyeokpersonalai.opensourceexplore.spotlight.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.spotlight.application.RefreshCandidatesHandler;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class RefreshCandidatesJobConfig {

    @Bean
    Job refreshCandidatesJob(
            JobRepository jobRepository,
            @Qualifier("refreshCandidatesStep") Step refreshCandidatesStep) {
        return new JobBuilder("refreshCandidatesJob", jobRepository)
                .start(refreshCandidatesStep)
                .build();
    }

    @Bean
    Step refreshCandidatesStep(BatchSteps steps, RefreshCandidatesHandler handler) {
        return steps.tasklet("refreshCandidatesStep", handler::handle);
    }
}
