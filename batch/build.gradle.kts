import org.springframework.boot.gradle.plugin.SpringBootPlugin

plugins {
    java
    id("com.diffplug.spotless") version "8.12.0"
    id("org.springframework.boot") version "4.1.3"
}

group = "io.github.hyeokpersonalai.opensourceexplore"
version = "0.1.0-SNAPSHOT"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation(platform(SpringBootPlugin.BOM_COORDINATES))
    implementation(platform("org.springframework.ai:spring-ai-bom:2.0.3"))
    implementation("org.springframework.boot:spring-boot-starter-batch-jdbc")
    implementation("org.springframework.ai:spring-ai-starter-model-ollama")
    runtimeOnly("com.h2database:h2")

    testImplementation("org.springframework.boot:spring-boot-starter-batch-jdbc-test")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
}

spotless {
    java {
        googleJavaFormat().aosp()
        forbidWildcardImports()
    }
}
