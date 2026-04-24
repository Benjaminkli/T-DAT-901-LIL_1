package com.epitech.cryptoviz_backend.configuration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class ClockConfig {

    @Bean
    public Clock clockUTC() {
        return Clock.systemUTC();
    }
}
