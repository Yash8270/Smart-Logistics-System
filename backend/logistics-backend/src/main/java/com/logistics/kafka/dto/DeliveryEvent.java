package com.logistics.kafka.dto;

public class DeliveryEvent extends BaseEvent {
    private String deliveryId;
    private String driverId;
    private String status;
    private String warehouseId;

    public DeliveryEvent() {}

    public DeliveryEvent(String deliveryId, String driverId, String status, String warehouseId) {
        this.deliveryId = deliveryId;
        this.driverId = driverId;
        this.status = status;
        this.warehouseId = warehouseId;
    }

    public String getDeliveryId() { return deliveryId; }
    public void setDeliveryId(String deliveryId) { this.deliveryId = deliveryId; }
    public String getDriverId() { return driverId; }
    public void setDriverId(String driverId) { this.driverId = driverId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getWarehouseId() { return warehouseId; }
    public void setWarehouseId(String warehouseId) { this.warehouseId = warehouseId; }
}
