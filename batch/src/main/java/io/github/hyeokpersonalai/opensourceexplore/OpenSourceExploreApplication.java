package io.github.hyeokpersonalai.opensourceexplore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OpenSourceExploreApplication {

    public static void main(String[] args) {
        var context = SpringApplication.run(OpenSourceExploreApplication.class, args);
        if (context.getEnvironment()
                .getProperty("spring.batch.job.enabled", Boolean.class, false)) {
            System.exit(SpringApplication.exit(context));
        }
    }
}
