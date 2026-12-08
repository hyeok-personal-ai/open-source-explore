package io.github.hyeokpersonalai.opensourceexplore.contribution.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.contribution.application.ReadContributionSheetHandler;
import io.github.hyeokpersonalai.opensourceexplore.contribution.application.RefreshContributionStatusHandler;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ContributionSyncJobConfig {

    @Bean
    Job contributionSyncJob(
            JobRepository jobRepository,
            @Qualifier("readContributionSheetStep") Step readContributionSheetStep,
            @Qualifier("refreshContributionStatusStep") Step refreshContributionStatusStep) {
        return new JobBuilder("contributionSyncJob", jobRepository)
                .start(readContributionSheetStep)
                .next(refreshContributionStatusStep)
                .build();
    }

    @Bean
    Step readContributionSheetStep(BatchSteps steps, ReadContributionSheetHandler handler) {
        return steps.tasklet("readContributionSheetStep", handler::handle);
    }

    @Bean
    Step refreshContributionStatusStep(BatchSteps steps, RefreshContributionStatusHandler handler) {
        return steps.tasklet("refreshContributionStatusStep", handler::handle);
    }
}
