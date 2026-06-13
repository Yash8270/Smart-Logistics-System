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

    @PostMapping("/deploy")
    @Transactional
    public ResponseEntity<Map<String, Object>> deployFleet() {
        List<Delivery> pendingDeliveries = deliveryRepository.findByStatusOrderByCreatedAtAsc(DeliveryStatus.CREATED);
        List<Driver> availableDrivers = driverRepository.findByStatusAndIsAvailableTrue(DriverStatus.AVAILABLE);

        int assignedCount = 0;
        int index = 0;

        for (Driver driver : availableDrivers) {
            if (index >= pendingDeliveries.size()) {
                break;
            }

            Delivery delivery = pendingDeliveries.get(index);
            
            // Assign delivery
            delivery.setStatus(DeliveryStatus.ASSIGNED);
            delivery.setDriver(driver);
            deliveryRepository.save(delivery);

            // Update driver
            driver.setStatus(DriverStatus.ASSIGNED);
            driver.setIsAvailable(false);
            driverRepository.save(driver);

            assignedCount++;
            index++;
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
}
