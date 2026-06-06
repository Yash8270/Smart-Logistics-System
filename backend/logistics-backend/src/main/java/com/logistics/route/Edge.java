package com.logistics.route;

public class Edge {

    private Node source;
    private Node destination;
    private Double distance;

    public Edge(
            Node source,
            Node destination,
            Double distance
    ) {
        this.source = source;
        this.destination = destination;
        this.distance = distance;
    }

    public Node getSource() {
        return source;
    }

    public Node getDestination() {
        return destination;
    }

    public Double getDistance() {
        return distance;
    }
}