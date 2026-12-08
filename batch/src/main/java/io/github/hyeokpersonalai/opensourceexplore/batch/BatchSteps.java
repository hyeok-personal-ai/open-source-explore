package io.github.hyeokpersonalai.opensourceexplore.batch;

import java.util.Map;
import java.util.function.Consumer;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.repeat.RepeatStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;

@Component
public class BatchSteps {

    private final JobRepository jobRepository;
    private final PlatformTransactionManager transactionManager;

    public BatchSteps(JobRepository jobRepository, PlatformTransactionManager transactionManager) {
        this.jobRepository = jobRepository;
        this.transactionManager = transactionManager;
    }

    public Step tasklet(String name, Runnable handler) {
        return tasklet(name, parameters -> handler.run());
    }

    public Step tasklet(String name, Consumer<Map<String, Object>> handler) {
        return new StepBuilder(name, jobRepository)
                .tasklet(
                        (contribution, chunkContext) -> {
                            handler.accept(chunkContext.getStepContext().getJobParameters());
                            return RepeatStatus.FINISHED;
                        },
                        transactionManager)
                .build();
    }
}
