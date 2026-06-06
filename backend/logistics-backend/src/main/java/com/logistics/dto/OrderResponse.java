package com.logistics.dto;

import com.logistics.enums.OrderStatus;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class OrderResponse {

    private UUID id;

    private String trackingNumber;

    private UUID customerId;

    private UUID warehouseId;

    private OrderStatus status;

    private Double totalAmount;

    private Double totalWeight;

    private Double deliveryFee;

    private Boolean isFragile;

    private String pickupAddress;

    private String deliveryAddress;

    private LocalDateTime estimatedDeliveryTime;

    private LocalDateTime actualDeliveryTime;

    private LocalDateTime createdAt;

    private List<OrderItemResponse> items =
            new ArrayList<>();

    public OrderResponse() {
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public void setTrackingNumber(
            String trackingNumber
    ) {
        this.trackingNumber = trackingNumber;
    }

    public UUID getCustomerId() {
        return customerId;
    }

    public void setCustomerId(
            UUID customerId
    ) {
        this.customerId = customerId;
    }

    public UUID getWarehouseId() {
        return warehouseId;
    }

    public void setWarehouseId(
            UUID warehouseId
    ) {
        this.warehouseId = warehouseId;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(
            OrderStatus status
    ) {
        this.status = status;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(
            Double totalAmount
    ) {
        this.totalAmount = totalAmount;
    }

    public Double getTotalWeight() {
        return totalWeight;
    }

    public void setTotalWeight(
            Double totalWeight
    ) {
        this.totalWeight = totalWeight;
    }

    public Double getDeliveryFee() {
        return deliveryFee;
    }

    public void setDeliveryFee(
            Double deliveryFee
    ) {
        this.deliveryFee = deliveryFee;
    }

    public Boolean getIsFragile() {
        return isFragile;
    }

    public void setIsFragile(
            Boolean fragile
    ) {
        isFragile = fragile;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(
            String pickupAddress
    ) {
        this.pickupAddress = pickupAddress;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public void setDeliveryAddress(
            String deliveryAddress
    ) {
        this.deliveryAddress = deliveryAddress;
    }

    public LocalDateTime getEstimatedDeliveryTime() {
        return estimatedDeliveryTime;
    }

    public void setEstimatedDeliveryTime(
            LocalDateTime estimatedDeliveryTime
    ) {
        this.estimatedDeliveryTime =
                estimatedDeliveryTime;
    }

    public LocalDateTime getActualDeliveryTime() {
        return actualDeliveryTime;
    }

    public void setActualDeliveryTime(
            LocalDateTime actualDeliveryTime
    ) {
        this.actualDeliveryTime =
                actualDeliveryTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(
            LocalDateTime createdAt
    ) {
        this.createdAt = createdAt;
    }

    public List<OrderItemResponse> getItems() {
        return items;
    }

    public void setItems(
            List<OrderItemResponse> items
    ) {
        this.items = items;
    }
}