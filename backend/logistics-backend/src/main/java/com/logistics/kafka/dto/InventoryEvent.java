package com.logistics.kafka.dto;

public class InventoryEvent extends BaseEvent {
    private String warehouseId;
    private String productId;
    private Integer quantity;

    public InventoryEvent() {}

    public InventoryEvent(String warehouseId, String productId, Integer quantity) {
        this.warehouseId = warehouseId;
        this.productId = productId;
        this.quantity = quantity;
    }

    public String getWarehouseId() { return warehouseId; }
    public void setWarehouseId(String warehouseId) { this.warehouseId = warehouseId; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
