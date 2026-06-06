package com.logistics.route;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class RouteOptimizer {

    @Autowired
    private DijkstraService dijkstraService;

    @Autowired
    private AStarService aStarService;

    public Double getBestRouteDistance(
            Double startLat,
            Double startLon,
            Double endLat,
            Double endLon
    ) {

        Double distance =
                dijkstraService.calculateDistance(
                        startLat,
                        startLon,
                        endLat,
                        endLon
                );

        return distance;
    }

    public Integer estimateTravelTime(
            Double distanceKm
    ) {

        double averageSpeed = 40.0;

        return (int)
                ((distanceKm / averageSpeed) * 60);
    }
}