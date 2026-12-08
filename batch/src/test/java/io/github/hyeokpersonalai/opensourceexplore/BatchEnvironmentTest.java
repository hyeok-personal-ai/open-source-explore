package io.github.hyeokpersonalai.opensourceexplore;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest
class BatchEnvironmentTest {

    @Autowired private JdbcTemplate jdbcTemplate;

    @Autowired private ApplicationContext context;

    @Test
    void startsBatchWithAnEmbeddedRepositoryAndNoModelServer() {
        assertThat(context.getBeansOfType(JobRepository.class)).hasSize(1);
        assertThat(
                        jdbcTemplate.queryForObject(
                                "SELECT COUNT(*) FROM BATCH_JOB_INSTANCE", Integer.class))
                .isZero();
        assertThat(context.getBeansOfType(ChatModel.class)).isEmpty();
        assertThat(context.getBeansOfType(Job.class).values())
                .extracting(Job::getName)
                .containsExactlyInAnyOrder(
                        "trendingJob",
                        "refreshCandidatesJob",
                        "prepareSpotlightJob",
                        "contributionSyncJob",
                        "studyGuideJob");
    }
}
