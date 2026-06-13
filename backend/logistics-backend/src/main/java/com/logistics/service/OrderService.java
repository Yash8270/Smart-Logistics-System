package com.logistics.service;

import com.logistics.dto.OrderItemRequest;
import com.logistics.dto.OrderRequest;
import com.logistics.entity.*;
import com.logistics.enums.OrderStatus;
import com.logistics.enums.DeliveryStatus;
import com.logistics.kafka.KafkaProducerService;
import com.logistics.kafka.OrderEvent;
import com.logistics.repository.*;
import com.logistics.route.RouteOptimizer;
import com.logistics.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.logistics.exception.NotFoundException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WarehouseSelectionService warehouseSelectionService;

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private RouteOptimizer routeOptimizer;

    @Autowired
    private InventoryReservationService inventoryReservationService;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Transactional
    public Order createOrder(OrderRequest request) {

        User customer = userRepository.findById(
                request.getCustomerId()
        ).orElseThrow(() ->
                new NotFoundException(
                        "Customer not found"
                )
        );

        if (
                request.getItems() == null ||
                request.getItems().isEmpty()
        ) {
            throw new RuntimeException(
                    "Order must contain at least one item"
            );
        }

        Order order = new Order();

        order.setCustomer(customer);

        order.setPickupAddress(
                request.getPickupAddress()
        );

        order.setPickupLatitude(
                request.getPickupLatitude()
        );

        order.setPickupLongitude(
                request.getPickupLongitude()
        );

        order.setDeliveryAddress(
                request.getDeliveryAddress()
        );

        order.setDeliveryLatitude(
                request.getDeliveryLatitude()
        );

        order.setDeliveryLongitude(
                request.getDeliveryLongitude()
        );

        order.setSpecialInstructions(
                request.getSpecialInstructions()
        );

        order.setStatus(
                OrderStatus.PENDING
        );

        List<OrderItem> orderItems =
                new ArrayList<>();

        Warehouse selectedWarehouse = null;

        for (
                OrderItemRequest itemRequest
                        : request.getItems()
        ) {

            Product product =
                    productRepository.findById(
                                    itemRequest.getProductId()
                            )
                            .orElseThrow(() ->
                                    new NotFoundException(
                                            "Product not found: "
                                                    + itemRequest.getProductId()
                                    )
                            );

            Warehouse warehouse =
                    warehouseSelectionService
                            .findWarehouseWithStock(
                                    product,
                                    itemRequest.getQuantity()
                            );

            if (selectedWarehouse == null) {
                selectedWarehouse = warehouse;
            }

            inventoryReservationService
                    .reserveInventory(
                            warehouse,
                            product,
                            itemRequest.getQuantity()
                    );

            OrderItem orderItem =
                    new OrderItem();

            orderItem.setOrder(order);

            orderItem.setProduct(product);

            orderItem.setQuantity(
                    itemRequest.getQuantity()
            );

            orderItem.setUnitPrice(
                    product.getPrice()
            );

            orderItem.setSubtotal(
        product.getPrice()
                * itemRequest.getQuantity()
);

orderItem.setTotalWeight(
        product.getWeight()
                * itemRequest.getQuantity()
);

            orderItems.add(orderItem);
        }

        order.setWarehouse(
                selectedWarehouse
        );

        order.setOrderItems(
                orderItems
        );

        

        order.calculateTotals();

        Order savedOrder =
        orderRepository.save(order);

        orderItemRepository.saveAll(
                orderItems
        );

        Delivery delivery = new Delivery();
        delivery.setOrder(savedOrder);
        delivery.setWarehouse(selectedWarehouse);
        delivery.setStatus(DeliveryStatus.CREATED);
        delivery.setCurrentLatitude(selectedWarehouse.getLatitude());
        delivery.setCurrentLongitude(selectedWarehouse.getLongitude());

        Double distance = routeOptimizer.getBestRouteDistance(
                selectedWarehouse.getLatitude(),
                selectedWarehouse.getLongitude(),
                savedOrder.getDeliveryLatitude(),
                savedOrder.getDeliveryLongitude()
        );

        Integer estimatedMinutes = routeOptimizer.estimateTravelTime(distance);

        delivery.setRouteDistanceKm(distance);
        delivery.setEstimatedTimeMinutes(estimatedMinutes);

        deliveryRepository.save(delivery);

        return savedOrder;
    }

    public List<Order> getAllOrders() {

        return orderRepository.findAll();
    }

    public Order getOrderById(
            UUID id
    ) {

        return orderRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Order not found"
                        )
                );
    }

    public List<Order> getOrdersByStatus(
            OrderStatus status
    ) {

        return orderRepository.findByStatus(
                status
        );
    }

    public List<Order> getOrdersByCustomer(
            User customer
    ) {

        return orderRepository.findByCustomer(
                customer
        );
    }
}