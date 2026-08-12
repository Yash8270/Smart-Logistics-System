package com.logistics.controller;

import com.logistics.entity.Delivery;
import com.logistics.entity.Driver;
import com.logistics.enums.DeliveryStatus;
import com.logistics.enums.DriverStatus;
import com.logistics.repository.DeliveryRepository;
import com.logistics.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.transaction.annotation.Transactional;

import com.logistics.kafka.KafkaProducerService;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fleet")
@CrossOrigin("*")
public class FleetController {

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @PostMapping("/deploy")
    @Transactional
    public ResponseEntity<Map<String, Object>> deployFleet() {
        List<Delivery> pendingDeliveries = deliveryRepository.findByStatusOrderByCreatedAtAsc(DeliveryStatus.CREATED);
        List<Driver> availableDrivers = driverRepository.findByStatusAndIsAvailableTrue(DriverStatus.AVAILABLE);

        int assignedCount = 0;
        int index = 0;

        for (Delivery delivery : pendingDeliveries) {
            if (availableDrivers.isEmpty()) {
                break;
            }

            // Find the nearest driver
            Driver nearestDriver = null;
            double minDistance = Double.MAX_VALUE;

            double warehouseLat = delivery.getWarehouse().getLatitude();
            double warehouseLon = delivery.getWarehouse().getLongitude();

            for (Driver driver : availableDrivers) {
                double dist = calculateDistance(warehouseLat, warehouseLon, driver.getCurrentLatitude(), driver.getCurrentLongitude());
                if (dist < minDistance) {
                    minDistance = dist;
                    nearestDriver = driver;
                }
            }

            if (nearestDriver != null) {
                // Assign delivery
                delivery.setStatus(DeliveryStatus.ASSIGNED);
                delivery.setDriver(nearestDriver);
                deliveryRepository.save(delivery);

                // Update driver
                nearestDriver.setStatus(DriverStatus.ASSIGNED);
                nearestDriver.setIsAvailable(false);
                driverRepository.save(nearestDriver);

                availableDrivers.remove(nearestDriver); // Driver is no longer available

                kafkaProducerService.publishDeliveryAssigned(delivery.getId().toString(), nearestDriver.getId().toString());

                assignedCount++;
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("assignedDeliveries", assignedCount);
        response.put("assignedDrivers", assignedCount);
        response.put("remainingDeliveries", pendingDeliveries.size() - assignedCount);
        response.put("message", "Fleet deployment completed");

        return ResponseEntity.ok(response);
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getFleetStatus() {
        long availableDrivers = driverRepository.countByStatus(DriverStatus.AVAILABLE); // Note: Could be isAvailable=true
        long assignedDrivers = driverRepository.countByStatus(DriverStatus.ASSIGNED);
        long pendingDeliveries = deliveryRepository.countByStatus(DeliveryStatus.CREATED);
        long activeDeliveries = deliveryRepository.countByStatus(DeliveryStatus.STARTED) + deliveryRepository.countByStatus(DeliveryStatus.ASSIGNED);

        Map<String, Object> response = new HashMap<>();
        response.put("availableDrivers", availableDrivers);
        response.put("assignedDrivers", assignedDrivers);
        response.put("pendingDeliveries", pendingDeliveries);
        response.put("activeDeliveries", activeDeliveries);

        return ResponseEntity.ok(response);
    }

    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        // Haversine formula
        final int R = 6371; // Earth radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
