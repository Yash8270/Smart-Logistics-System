package com.logistics.kafka;

import java.time.LocalDateTime;

public class OrderEvent {

    private String eventType;
    private String orderId;
    private LocalDateTime timestamp;

    public OrderEvent() {
    }

    public OrderEvent(
            String eventType,
            String orderId
    ) {
        this.eventType = eventType;
        this.orderId = orderId;
        this.timestamp = LocalDateTime.now();
    }

    public String getEventType() {
        return eventType;
    }

    public String getOrderId() {
        return orderId;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }
}