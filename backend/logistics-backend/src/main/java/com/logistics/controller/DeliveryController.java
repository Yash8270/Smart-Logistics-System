package com.logistics.controller;

import com.logistics.entity.Delivery;
import com.logistics.enums.DeliveryStatus;
import com.logistics.service.DeliveryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin("*")
public class DeliveryController {

    @Autowired
    private DeliveryService deliveryService;

    @Autowired
    private com.logistics.repository.UserRepository userRepository;

    @Autowired
    private com.logistics.repository.DriverRepository driverRepository;

    @PostMapping("/{orderId}")
    public Delivery createDelivery(
            @PathVariable UUID orderId
    ) {

        return deliveryService.createDelivery(
                orderId
        );
    }

    @PutMapping("/{deliveryId}/start")
    public Delivery startDelivery(
            @PathVariable UUID deliveryId
    ) {

        return deliveryService.startDelivery(
                deliveryId
        );
    }

    @PutMapping("/{deliveryId}/complete")
    public Delivery completeDelivery(
            @PathVariable UUID deliveryId
    ) {

        return deliveryService.completeDelivery(
                deliveryId
        );
    }

    @PutMapping("/{deliveryId}/fail")
    public Delivery failDelivery(
            @PathVariable UUID deliveryId,
            @RequestParam String reason
    ) {

        return deliveryService.failDelivery(
                deliveryId,
                reason
        );
    }

    @PutMapping("/{deliveryId}/location")
    public Delivery updateLocation(
            @PathVariable UUID deliveryId,
            @RequestParam Double latitude,
            @RequestParam Double longitude
    ) {

        return deliveryService.updateDriverLocation(
                deliveryId,
                latitude,
                longitude
        );
    }

    @GetMapping("/{id}")
    public Delivery getDeliveryById(
            @PathVariable UUID id
    ) {

        return deliveryService.getDeliveryById(
                id
        );
    }

    @GetMapping
    public List<Delivery> getAllDeliveries() {

        return deliveryService.getAllDeliveries();
    }

    @GetMapping("/status/{status}")
    public List<Delivery> getByStatus(
            @PathVariable DeliveryStatus status
    ) {
        return deliveryService.getDeliveriesByStatus(status);
    }

    @GetMapping("/my-deliveries")
    public List<Delivery> getMyDeliveries(java.security.Principal principal) {
        com.logistics.entity.User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("User not found"));
        com.logistics.entity.Driver driver = driverRepository.findByUser(user)
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("Driver profile not found"));
        return deliveryService.getDeliveriesByDriver(driver);
    }
}