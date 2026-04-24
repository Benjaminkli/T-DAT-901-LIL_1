package com.epitech.cryptoviz_backend.configuration;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/**
 * Configuration for asynchronous processing.
 * Enables parallel NLP processing to improve throughput from ~1 article/sec to ~3-5 articles/sec.
 */
@Slf4j
@Configuration
@EnableAsync(proxyTargetClass = true)
public class AsyncConfig {

    /**
     * Thread pool executor for NLP processing.
     * Size based on CPU cores and expected NLP workload (each analysis takes 500ms-2s).
     *
     * @return configured thread pool executor
     */
    @Bean(name = "nlpTaskExecutor")
    public Executor nlpTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();

        // Core pool size: number of threads to keep alive even if idle
        executor.setCorePoolSize(8);

        // Max pool size: maximum number of threads
        executor.setMaxPoolSize(16);

        // Queue capacity: how many tasks to queue before rejecting
        executor.setQueueCapacity(500);

        // Thread name prefix for easier debugging
        executor.setThreadNamePrefix("nlp-async-");

        // What to do when queue is full
        executor.setRejectedExecutionHandler(new java.util.concurrent.ThreadPoolExecutor.AbortPolicy());

        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(60);

        executor.initialize();

        log.info("Initialized NLP async executor with core={}, max={}, queue={}",
            executor.getCorePoolSize(), executor.getMaxPoolSize(), executor.getQueueCapacity());

        return executor;
    }
}
