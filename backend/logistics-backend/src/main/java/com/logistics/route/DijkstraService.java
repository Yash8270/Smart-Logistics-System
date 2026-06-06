package com.logistics.route;

import org.springframework.stereotype.Service;

@Service
public class DijkstraService {

    public Double calculateDistance(
            Double startLat,
            Double startLon,
            Double endLat,
            Double endLon
    ) {

        double latDiff =
                endLat - startLat;

        double lonDiff =
                endLon - startLon;

        return Math.sqrt(
                latDiff * latDiff +
                lonDiff * lonDiff
        ) * 111;
    }
}