package io.github.hyeokpersonalai.opensourceexplore.study.batch;

import io.github.hyeokpersonalai.opensourceexplore.batch.BatchSteps;
import io.github.hyeokpersonalai.opensourceexplore.study.application.BuildStudyGuideHandler;
import io.github.hyeokpersonalai.opensourceexplore.study.application.CollectStudySourcesHandler;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class StudyGuideJobConfig {

    @Bean
    Job studyGuideJob(
            JobRepository jobRepository,
            @Qualifier("collectStudySourcesStep") Step collectStudySourcesStep,
            @Qualifier("buildStudyGuideStep") Step buildStudyGuideStep) {
        return new JobBuilder("studyGuideJob", jobRepository)
                .start(collectStudySourcesStep)
                .next(buildStudyGuideStep)
                .build();
    }

    @Bean
    Step collectStudySourcesStep(BatchSteps steps, CollectStudySourcesHandler handler) {
        return steps.tasklet("collectStudySourcesStep", handler::handle);
    }

    @Bean
    Step buildStudyGuideStep(BatchSteps steps, BuildStudyGuideHandler handler) {
        return steps.tasklet("buildStudyGuideStep", handler::handle);
    }
}
