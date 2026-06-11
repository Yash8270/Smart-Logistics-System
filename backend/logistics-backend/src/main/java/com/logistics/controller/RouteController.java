package com.logistics.controller;

import com.logistics.dto.RouteResponseDTO;
import com.logistics.entity.Delivery;
import com.logistics.enums.DeliveryStatus;
import com.logistics.repository.DeliveryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin("*")
public class RouteController {

    @Autowired
    private DeliveryRepository deliveryRepository;

    @GetMapping
    public List<RouteResponseDTO> getRoutes() {
        return deliveryRepository.findAll().stream()
            .map(this::mapToDTO)
            .collect(Collectors.toList());
    }

    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        List<Delivery> deliveries = deliveryRepository.findAll();
        
        long activeRoutes = deliveries.stream()
            .filter(d -> d.getStatus() == DeliveryStatus.ASSIGNED || d.getStatus() == DeliveryStatus.STARTED)
            .count();
            
        long completedRoutes = deliveries.stream()
            .filter(d -> d.getStatus() == DeliveryStatus.COMPLETED)
            .count();
            
        long failedRoutes = deliveries.stream()
            .filter(d -> d.getStatus() == DeliveryStatus.FAILED)
            .count();
            
        double averageDistance = deliveries.stream()
            .filter(d -> d.getRouteDistanceKm() != null)
            .mapToDouble(Delivery::getRouteDistanceKm)
            .average()
            .orElse(0.0);
            
        return Map.of(
            "activeRoutes", activeRoutes,
            "completedRoutes", completedRoutes,
            "failedRoutes", failedRoutes,
            "averageDistance", Math.round(averageDistance * 100.0) / 100.0
        );
    }

    private RouteResponseDTO mapToDTO(Delivery delivery) {
        RouteResponseDTO dto = new RouteResponseDTO();
        dto.setDeliveryId(delivery.getId());
        dto.setStatus(delivery.getStatus());
        dto.setDistanceKm(delivery.getRouteDistanceKm());
        dto.setEstimatedTimeMinutes(delivery.getEstimatedTimeMinutes());
        dto.setCurrentLatitude(delivery.getCurrentLatitude());
        dto.setCurrentLongitude(delivery.getCurrentLongitude());
        dto.setCreatedAt(delivery.getCreatedAt());
        dto.setStartedAt(delivery.getStartedAt());
        dto.setCompletedAt(delivery.getCompletedAt());
        
        if (delivery.getOrder() != null) {
            dto.setTrackingNumber(delivery.getOrder().getTrackingNumber());
            dto.setDestinationAddress(delivery.getOrder().getDeliveryAddress());
            dto.setPickupAddress(delivery.getOrder().getPickupAddress());
        }
        
        if (delivery.getDriver() != null && delivery.getDriver().getUser() != null) {
            dto.setDriverName(delivery.getDriver().getUser().getFirstName() + " " + delivery.getDriver().getUser().getLastName());
        }
        
        if (delivery.getWarehouse() != null) {
            dto.setWarehouseName(delivery.getWarehouse().getName());
        }
        
        return dto;
    }
}
