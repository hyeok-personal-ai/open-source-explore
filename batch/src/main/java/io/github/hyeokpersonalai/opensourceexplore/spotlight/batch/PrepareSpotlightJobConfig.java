package io.github.hyeokpersonalai.opensourceexplore.spotlight.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.spotlight.application.AnalyzeSpotlightHandler;
import io.github.hyeokpersonalai.opensourceexplore.spotlight.application.CollectSpotlightEvidenceHandler;
import io.github.hyeokpersonalai.opensourceexplore.spotlight.application.PickSpotlightHandler;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class PrepareSpotlightJobConfig {

    @Bean
    Job prepareSpotlightJob(
            JobRepository jobRepository,
            @Qualifier("pickSpotlightStep") Step pickSpotlightStep,
            @Qualifier("collectSpotlightEvidenceStep") Step collectSpotlightEvidenceStep,
            @Qualifier("analyzeSpotlightStep") Step analyzeSpotlightStep) {
        return new JobBuilder("prepareSpotlightJob", jobRepository)
                .start(pickSpotlightStep)
                .next(collectSpotlightEvidenceStep)
                .next(analyzeSpotlightStep)
                .build();
    }

    @Bean
    Step pickSpotlightStep(BatchSteps steps, PickSpotlightHandler handler) {
        return steps.tasklet("pickSpotlightStep", handler::handle);
    }

    @Bean
    Step collectSpotlightEvidenceStep(BatchSteps steps, CollectSpotlightEvidenceHandler handler) {
        return steps.tasklet("collectSpotlightEvidenceStep", handler::handle);
    }

    @Bean
    Step analyzeSpotlightStep(BatchSteps steps, AnalyzeSpotlightHandler handler) {
        return steps.tasklet("analyzeSpotlightStep", handler::handle);
    }
}
