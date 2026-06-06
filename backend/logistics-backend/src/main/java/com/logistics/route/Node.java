package com.logistics.route;

public class Node {

    private String id;
    private Double latitude;
    private Double longitude;

    public Node(
            String id,
            Double latitude,
            Double longitude
    ) {
        this.id = id;
        this.latitude = latitude;
        this.longitude = longitude;
    }

    public String getId() {
        return id;
    }

    public Double getLatitude() {
        return latitude;
    }

    public Double getLongitude() {
        return longitude;
    }
}