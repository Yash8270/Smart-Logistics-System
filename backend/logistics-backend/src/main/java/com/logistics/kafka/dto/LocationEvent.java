package com.logistics.kafka.dto;

public class LocationEvent extends BaseEvent {
    private String deliveryId;
    private Double latitude;
    private Double longitude;

    public LocationEvent() {}

    public LocationEvent(String deliveryId, Double latitude, Double longitude) {
        this.deliveryId = deliveryId;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public String getDeliveryId() { return deliveryId; }
    public void setDeliveryId(String deliveryId) { this.deliveryId = deliveryId; }
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
}
