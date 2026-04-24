package com.epitech.cryptoviz_backend.service.event.dto;

import org.springframework.context.ApplicationEvent;

public class MetricsUpdateEvent extends ApplicationEvent {
    public MetricsUpdateEvent(Object source) {
        super(source);
    }
}
