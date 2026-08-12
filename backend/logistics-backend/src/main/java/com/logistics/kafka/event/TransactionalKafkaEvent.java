package com.logistics.kafka.event;

import com.logistics.kafka.dto.BaseEvent;
import org.springframework.context.ApplicationEvent;

public class TransactionalKafkaEvent extends ApplicationEvent {

    private final String topic;
    private final BaseEvent payload;
    private final String entityId;

    public TransactionalKafkaEvent(Object source, String topic, BaseEvent payload, String entityId) {
        super(source);
        this.topic = topic;
        this.payload = payload;
        this.entityId = entityId;
    }

    public String getTopic() {
        return topic;
    }

    public BaseEvent getPayload() {
        return payload;
    }

    public String getEntityId() {
        return entityId;
    }
}
