package com.logistics.service;

import com.logistics.enums.DeliveryStatus;
import com.logistics.enums.DriverStatus;
import com.logistics.enums.OrderStatus;
import com.logistics.repository.DeliveryRepository;
import com.logistics.repository.DriverRepository;
import com.logistics.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AnalyticsService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private DriverRepository driverRepository;

    public Map<String, Object> getDashboardMetrics() {

        Map<String, Object> metrics =
                new HashMap<>();

        metrics.put(
                "totalOrders",
                orderRepository.count()
        );

        metrics.put(
                "pendingOrders",
                orderRepository.countByStatus(
                        OrderStatus.PENDING
                )
        );

        metrics.put(
                "completedDeliveries",
                deliveryRepository.countByStatus(
                        DeliveryStatus.COMPLETED
                )
        );

        metrics.put(
                "activeDrivers",
                driverRepository.countByStatus(
                        DriverStatus.AVAILABLE
                )
        );

        return metrics;
    }
}