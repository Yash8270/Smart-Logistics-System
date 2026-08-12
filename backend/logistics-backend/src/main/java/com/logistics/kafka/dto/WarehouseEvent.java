package com.logistics.kafka.dto;

public class WarehouseEvent extends BaseEvent {
    private String warehouseId;
    private Integer currentUtilization;

    public WarehouseEvent() {}

    public WarehouseEvent(String warehouseId, Integer currentUtilization) {
        this.warehouseId = warehouseId;
        this.currentUtilization = currentUtilization;
    }

    public String getWarehouseId() { return warehouseId; }
    public void setWarehouseId(String warehouseId) { this.warehouseId = warehouseId; }
    public Integer getCurrentUtilization() { return currentUtilization; }
    public void setCurrentUtilization(Integer currentUtilization) { this.currentUtilization = currentUtilization; }
}
