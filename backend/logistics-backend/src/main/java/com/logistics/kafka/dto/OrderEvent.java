package com.logistics.kafka.dto;

public class OrderEvent extends BaseEvent {
    private String orderId;
    private String customerId;

    public OrderEvent() {}

    public OrderEvent(String orderId, String customerId) {
        this.orderId = orderId;
        this.customerId = customerId;
    }

    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }
    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }
}
