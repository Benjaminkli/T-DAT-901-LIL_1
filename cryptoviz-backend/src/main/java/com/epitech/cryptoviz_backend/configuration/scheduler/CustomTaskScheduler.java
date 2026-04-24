package com.epitech.cryptoviz_backend.configuration.scheduler;

import com.epitech.cryptoviz_backend.configuration.runnable.ArticleFailedAnalysisRunnable;
import com.epitech.cryptoviz_backend.service.ArticleService;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.support.CronTrigger;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class CustomTaskScheduler {

    @Value("${app.scheduler.cron.article-failed-analysis}")
    private String articleFailedAnalysisCronExpression;

    private final TaskScheduler taskScheduler;

    public CustomTaskScheduler(TaskScheduler taskScheduler, ArticleService articleService) {
        this.taskScheduler = taskScheduler;

        // Schedule
        this.scheduling(new ArticleFailedAnalysisRunnable(articleService), "ArticleFailedAnalysisRunnable", articleFailedAnalysisCronExpression);
    }

    private void scheduling(final Runnable task, String taskName, String cronExpression) {
        if (StringUtils.isNotBlank(cronExpression)) {
            taskScheduler.schedule(task, new CronTrigger(cronExpression));
        } else {
            log.error("[ArticleFailedAnalysisRunnable] Cron expression is null or empty for task: {}", taskName);
        }
    }
}
