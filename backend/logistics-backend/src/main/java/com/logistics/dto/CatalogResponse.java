package com.logistics.dto;

import java.util.UUID;

public class CatalogResponse {

    private UUID productId;
    private String name;
    private String sku;
    private Double price;
    private Double weight;
    private String category;
    private String brand;
    private String description;
    private Integer availableQuantity;
    private Long warehouseCount;
    private Boolean isAvailable;

    public CatalogResponse() {
    }

    public CatalogResponse(UUID productId, String name, String sku, Double price, Double weight, String category, String brand, String description, Long availableQuantity, Long warehouseCount, Boolean isAvailable) {
        this.productId = productId;
        this.name = name;
        this.sku = sku;
        this.price = price;
        this.weight = weight;
        this.category = category;
        this.brand = brand;
        this.description = description;
        this.availableQuantity = availableQuantity != null ? availableQuantity.intValue() : 0;
        this.warehouseCount = warehouseCount;
        this.isAvailable = isAvailable;
    }

    public UUID getProductId() {
        return productId;
    }

    public void setProductId(UUID productId) {
        this.productId = productId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Double getWeight() {
        return weight;
    }

    public void setWeight(Double weight) {
        this.weight = weight;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getAvailableQuantity() {
        return availableQuantity;
    }

    public void setAvailableQuantity(Integer availableQuantity) {
        this.availableQuantity = availableQuantity;
    }

    public Long getWarehouseCount() {
        return warehouseCount;
    }

    public void setWarehouseCount(Long warehouseCount) {
        this.warehouseCount = warehouseCount;
    }

    public Boolean getIsAvailable() {
        return isAvailable;
    }

    public void setIsAvailable(Boolean isAvailable) {
        this.isAvailable = isAvailable;
    }
}
