package com.logistics.service;

import com.logistics.enums.DeliveryStatus;
import com.logistics.enums.DriverStatus;
import com.logistics.enums.OrderStatus;
import com.logistics.repository.DeliveryRepository;
import com.logistics.repository.DriverRepository;
import com.logistics.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.logistics.cache.CacheNames;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.Cacheable;

@Service
public class AnalyticsService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Cacheable(CacheNames.ANALYTICS_DASHBOARD)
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

    public Map<String, Object> getCustomerDashboardMetrics(com.logistics.entity.User customer) {
        Map<String, Object> metrics = new HashMap<>();
        var orders = orderRepository.findByCustomer(customer);
        metrics.put("totalOrders", orders.size());
        metrics.put("pendingOrders", orders.stream().filter(o -> o.getStatus() == OrderStatus.PENDING).count());
        metrics.put("deliveredOrders", orders.stream().filter(o -> o.getStatus() == OrderStatus.DELIVERED).count());
        metrics.put("activeDeliveries", orders.stream().filter(o -> o.getStatus() == OrderStatus.PICKED_UP || o.getStatus() == OrderStatus.IN_TRANSIT).count());
        return metrics;
    }

    public Map<String, Object> getDriverDashboardMetrics(com.logistics.entity.Driver driver) {
        Map<String, Object> metrics = new HashMap<>();
        var deliveries = deliveryRepository.findByDriver(driver);
        metrics.put("assignedDeliveries", deliveries.stream().filter(d -> d.getStatus() == DeliveryStatus.ASSIGNED).count());
        metrics.put("completedDeliveries", deliveries.stream().filter(d -> d.getStatus() == DeliveryStatus.COMPLETED).count());
        metrics.put("pendingDeliveries", deliveries.stream().filter(d -> d.getStatus() == DeliveryStatus.ASSIGNED || d.getStatus() == DeliveryStatus.STARTED).count());
        return metrics;
    }

    @Autowired
    private com.logistics.repository.WarehouseRepository warehouseRepository;

    @Cacheable(CacheNames.ANALYTICS_TELEMETRY)
    public Map<String, Object> getControlTowerTelemetry() {
        Map<String, Object> telemetry = new HashMap<>();

        // 1. Global Metrics
        long activeAssets = driverRepository.countByStatus(DriverStatus.AVAILABLE) +
                driverRepository.countByStatus(DriverStatus.ASSIGNED) +
                driverRepository.countByStatus(DriverStatus.PICKUP_IN_PROGRESS) +
                driverRepository.countByStatus(DriverStatus.DELIVERY_IN_PROGRESS);

        long totalWarehouses = warehouseRepository.count();
        long activeDeliveriesCount = deliveryRepository.countByStatus(DeliveryStatus.STARTED) +
                deliveryRepository.countByStatus(DeliveryStatus.ASSIGNED);

        telemetry.put("activeAssets", activeAssets + activeDeliveriesCount);

        // 2. Fleet Status
        List<Map<String, Object>> fleetStatus = new java.util.ArrayList<>();
        List<com.logistics.entity.Delivery> activeDeliveries = new java.util.ArrayList<>();
        activeDeliveries.addAll(deliveryRepository.findByStatus(DeliveryStatus.ASSIGNED));
        activeDeliveries.addAll(deliveryRepository.findByStatus(DeliveryStatus.STARTED));
        
        for (com.logistics.entity.Delivery delivery : activeDeliveries) {
            Map<String, Object> fleetData = new HashMap<>();
            fleetData.put("id", delivery.getId());
            // Create a pseudo tracking number from UUID
            fleetData.put("trackingNumber", "TRK-" + delivery.getId().toString().substring(0, 4).toUpperCase());
            fleetData.put("status", delivery.getStatus().name());
            fleetData.put("driverName", (delivery.getDriver() != null && delivery.getDriver().getUser() != null) ? delivery.getDriver().getUser().getFirstName() + " " + delivery.getDriver().getUser().getLastName() : "Unassigned");
            fleetData.put("destination", delivery.getOrder().getDeliveryAddress());
            fleetData.put("progress", delivery.getStatus() == DeliveryStatus.STARTED ? 50 : 10);
            fleetStatus.add(fleetData);
        }
        telemetry.put("fleetStatus", fleetStatus);

        // 3. Warehouse Health
        List<Map<String, Object>> warehouseHealth = new java.util.ArrayList<>();
        List<com.logistics.entity.Warehouse> warehouses = warehouseRepository.findAll();
        long totalUtilization = 0;
        long totalCapacity = 0;

        for (com.logistics.entity.Warehouse warehouse : warehouses) {
            Map<String, Object> whData = new HashMap<>();
            whData.put("name", warehouse.getName());
            whData.put("capacity", warehouse.getCapacity());
            whData.put("usage", warehouse.getCurrentUtilization());
            int utilizationPercent = warehouse.getCapacity() > 0 ? 
                    (warehouse.getCurrentUtilization() * 100) / warehouse.getCapacity() : 0;
            whData.put("utilizationPercentage", utilizationPercent);
            warehouseHealth.add(whData);

            totalUtilization += warehouse.getCurrentUtilization();
            totalCapacity += warehouse.getCapacity();
        }
        telemetry.put("warehouseHealth", warehouseHealth);
        telemetry.put("globalHealthAvg", totalCapacity > 0 ? (totalUtilization * 100) / totalCapacity : 100);

        // 4. Driver Status
        List<Map<String, Object>> driverStatusList = new java.util.ArrayList<>();
        List<com.logistics.entity.Driver> allDrivers = driverRepository.findAll();
        for (com.logistics.entity.Driver driver : allDrivers) {
            Map<String, Object> dData = new HashMap<>();
            dData.put("name", driver.getUser() != null ? driver.getUser().getFirstName() + " " + driver.getUser().getLastName() : "Unknown");
            dData.put("status", driver.getStatus().name());
            dData.put("vehicleType", driver.getVehicleType());
            dData.put("licenseNumber", driver.getLicenseNumber());
            driverStatusList.add(dData);
        }
        telemetry.put("driverStatus", driverStatusList);

        // 5. Real-Time Alerts
        List<Map<String, Object>> alerts = new java.util.ArrayList<>();
        
        // Alert on Failed Deliveries
        List<com.logistics.entity.Delivery> failedDeliveries = deliveryRepository.findByStatus(DeliveryStatus.FAILED);
        for (com.logistics.entity.Delivery failed : failedDeliveries) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("type", "CRITICAL");
            alert.put("title", "Delivery Failed");
            alert.put("subject", "Delivery " + failed.getId().toString().substring(0, 8));
            alert.put("description", "Failure reason: " + (failed.getFailureReason() != null ? failed.getFailureReason() : "Unknown"));
            alert.put("time", failed.getUpdatedAt() != null ? failed.getUpdatedAt().toString() : "Recent");
            alerts.add(alert);
        }

        // Alert on Offline Drivers
        List<com.logistics.entity.Driver> offlineDrivers = driverRepository.findByStatus(DriverStatus.OFFLINE);
        for (com.logistics.entity.Driver offline : offlineDrivers) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("type", "WARNING");
            alert.put("title", "Driver Offline");
            alert.put("subject", offline.getUser() != null ? offline.getUser().getFirstName() + " " + offline.getUser().getLastName() : "Unknown");
            alert.put("description", "Driver has gone offline.");
            alert.put("time", "Recent");
            alerts.add(alert);
        }

        // Alert on Warehouse Capacity ( > 90% )
        for (com.logistics.entity.Warehouse warehouse : warehouses) {
            int utilizationPercent = warehouse.getCapacity() > 0 ? 
                    (warehouse.getCurrentUtilization() * 100) / warehouse.getCapacity() : 0;
            if (utilizationPercent > 90) {
                Map<String, Object> alert = new HashMap<>();
                alert.put("type", "WARNING");
                alert.put("title", "Capacity Warning");
                alert.put("subject", warehouse.getName());
                alert.put("description", "Warehouse is at " + utilizationPercent + "% capacity.");
                alert.put("time", "Real-time");
                alerts.add(alert);
            }
        }

        telemetry.put("alerts", alerts);

        return telemetry;
    }
}