package com.logistics.service;

import com.logistics.entity.Delivery;
import com.logistics.entity.Driver;
import com.logistics.entity.Order;
import com.logistics.enums.DeliveryStatus;
import com.logistics.enums.OrderStatus;
import com.logistics.enums.DriverStatus;
import com.logistics.repository.DeliveryRepository;
import com.logistics.repository.OrderRepository;
import com.logistics.repository.DriverRepository;
import com.logistics.route.RouteOptimizer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import com.logistics.cache.CacheNames;
import com.logistics.route.RouteOptimizer;
import com.logistics.exception.NotFoundException;
import com.logistics.kafka.KafkaProducerService;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class DeliveryService {

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private DriverAssignmentService driverAssignmentService;

    @Autowired
    private RouteOptimizer routeOptimizer;

    @Autowired
    private InventoryReservationService inventoryReservationService;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true)
    })
    public Delivery createDelivery(
            UUID orderId
    ) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Order not found"
                        ));

        Double distance =
                routeOptimizer.getBestRouteDistance(
                        order.getWarehouse()
                                .getLatitude(),
                        order.getWarehouse()
                                .getLongitude(),

                        order.getDeliveryLatitude(),
                        order.getDeliveryLongitude()
                );

        Integer estimatedMinutes =
                routeOptimizer.estimateTravelTime(
                        distance
                );

        Delivery delivery =
                new Delivery();

        delivery.setOrder(order);

        delivery.setWarehouse(
                order.getWarehouse()
        );

        delivery.setStatus(
                DeliveryStatus.CREATED
        );

        delivery.setRouteDistanceKm(
                distance
        );

        delivery.setEstimatedTimeMinutes(
                estimatedMinutes
        );

        return deliveryRepository.save(
                delivery
        );
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERY_BY_ID, key = "#deliveryId")
    })
    public Delivery startDelivery(
            UUID deliveryId
    ) {

        Delivery delivery =
                getDeliveryById(deliveryId);

        delivery.setStatus(
                DeliveryStatus.STARTED
        );

        delivery.setStartedAt(
                LocalDateTime.now()
        );

        Driver driver = delivery.getDriver();
        if (driver != null) {
            driver.setStatus(DriverStatus.DELIVERY_IN_PROGRESS);
            driverRepository.save(driver);
        }

        Delivery savedDelivery = deliveryRepository.save(delivery);
        kafkaProducerService.publishDeliveryStarted(savedDelivery.getId().toString(), driver != null ? driver.getId().toString() : "UNASSIGNED");
        return savedDelivery;
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERY_BY_ID, key = "#deliveryId")
    })
    public Delivery markOutForDelivery(
            UUID deliveryId
    ) {

        Delivery delivery =
                getDeliveryById(deliveryId);

        delivery.setOutForDeliveryAt(
                LocalDateTime.now()
        );

        return deliveryRepository.save(
                delivery
        );
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERY_BY_ID, key = "#deliveryId")
    })
    public Delivery completeDelivery(
        UUID deliveryId
) {

    Delivery delivery =
            getDeliveryById(deliveryId);

    delivery.setStatus(
            DeliveryStatus.COMPLETED
    );

    delivery.setCompletedAt(
            LocalDateTime.now()
    );

    Order order =
            delivery.getOrder();

    order.setStatus(
            OrderStatus.DELIVERED
    );

    for (com.logistics.entity.OrderItem item : order.getOrderItems()) {
        inventoryReservationService.confirmInventoryUsage(
                delivery.getWarehouse(),
                item.getProduct(),
                item.getQuantity()
        );
    }

    orderRepository.save(
            order
    );

    Driver driver = delivery.getDriver();
    if (driver != null) {
        driver.setStatus(DriverStatus.AVAILABLE);
        driver.setIsAvailable(true);
        driverRepository.save(driver);
    }

    Delivery savedDelivery = deliveryRepository.save(delivery);
    kafkaProducerService.publishDeliveryCompleted(savedDelivery.getId().toString(), driver != null ? driver.getId().toString() : "UNASSIGNED");
    return savedDelivery;
}

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERY_BY_ID, key = "#deliveryId")
    })
    public Delivery failDelivery(
            UUID deliveryId,
            String reason
    ) {

        Delivery delivery =
                getDeliveryById(deliveryId);

        delivery.setStatus(
                DeliveryStatus.FAILED
        );

        delivery.setFailureReason(
                reason
        );

        delivery.setDeliveryAttempts(
                delivery.getDeliveryAttempts() + 1
        );

        Order order = delivery.getOrder();
        order.setStatus(OrderStatus.CANCELLED);
        orderRepository.save(order);

        for (com.logistics.entity.OrderItem item : order.getOrderItems()) {
            inventoryReservationService.releaseReservation(
                    delivery.getWarehouse(),
                    item.getProduct(),
                    item.getQuantity()
            );
        }

        Driver driver = delivery.getDriver();
        if (driver != null) {
            driver.setStatus(DriverStatus.AVAILABLE);
            driver.setIsAvailable(true);
            driverRepository.save(driver);
        }

        Delivery savedDelivery = deliveryRepository.save(delivery);
        kafkaProducerService.publishDeliveryFailed(savedDelivery.getId().toString(), driver != null ? driver.getId().toString() : "UNASSIGNED");
        return savedDelivery;
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DELIVERIES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_DRIVER, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERIES_BY_STATUS, allEntries = true),
        @CacheEvict(value = CacheNames.DELIVERY_BY_ID, key = "#deliveryId")
    })
    public Delivery updateDriverLocation(
            UUID deliveryId,
            Double latitude,
            Double longitude
    ) {

        Delivery delivery =
                getDeliveryById(deliveryId);

        delivery.setCurrentLatitude(
                latitude
        );

        delivery.setCurrentLongitude(
                longitude
        );

        Delivery savedDelivery = deliveryRepository.save(delivery);
        kafkaProducerService.publishDeliveryLocationUpdated(savedDelivery.getId().toString(), latitude, longitude);
        return savedDelivery;
    }

    @Cacheable(value = CacheNames.DELIVERY_BY_ID, key = "#id")
    public Delivery getDeliveryById(
            UUID id
    ) {

        return deliveryRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Delivery not found"
                        ));
    }

    @Cacheable(CacheNames.DELIVERIES_ALL)
    public List<Delivery> getAllDeliveries() {

        return deliveryRepository.findAll();
    }

    @Cacheable(CacheNames.DELIVERIES_BY_STATUS)
    public List<Delivery> getDeliveriesByStatus(
            DeliveryStatus status
    ) {

        return deliveryRepository.findByStatus(
                status
        );
    }

    @Cacheable(CacheNames.DELIVERIES_BY_DRIVER)
    public List<Delivery> getDeliveriesByDriver(Driver driver) {
        return deliveryRepository.findByDriver(driver);
    }
}