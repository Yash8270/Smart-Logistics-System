package com.logistics.controller;

import com.logistics.entity.Delivery;
import com.logistics.entity.Driver;
import com.logistics.entity.Inventory;
import com.logistics.entity.Warehouse;
import com.logistics.enums.DeliveryStatus;
import com.logistics.enums.DriverStatus;
import com.logistics.repository.DeliveryRepository;
import com.logistics.repository.DriverRepository;
import com.logistics.repository.InventoryRepository;
import com.logistics.repository.WarehouseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/digital-twin")
@CrossOrigin("*")
public class DigitalTwinController {

    @Autowired
    private DeliveryRepository deliveryRepository;

    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @GetMapping("/analytics")
    public Map<String, Object> getAnalytics() {
        Map<String, Object> analytics = new HashMap<>();

        // Deliveries
        List<Delivery> allDeliveries = deliveryRepository.findAll();
        long activeDeliveries = allDeliveries.stream()
                .filter(d -> d.getStatus() == DeliveryStatus.ASSIGNED || d.getStatus() == DeliveryStatus.STARTED)
                .count();
        long completedDeliveries = allDeliveries.stream()
                .filter(d -> d.getStatus() == DeliveryStatus.COMPLETED)
                .count();
        long failedDeliveries = allDeliveries.stream()
                .filter(d -> d.getStatus() == DeliveryStatus.FAILED)
                .count();

        long totalDeliveries = allDeliveries.size();
        int deliverySuccessRate = totalDeliveries > 0 ? (int) Math.round(((double) completedDeliveries / totalDeliveries) * 100) : 0;

        // Drivers
        List<Driver> allDrivers = driverRepository.findAll();
        long activeDrivers = allDrivers.stream()
                .filter(d -> d.getStatus() != DriverStatus.OFFLINE)
                .count();

        // Warehouses
        List<Warehouse> allWarehouses = warehouseRepository.findAll();
        long activeWarehouses = allWarehouses.stream()
                .filter(w -> w.getIsActive() != null && w.getIsActive())
                .count();

        long totalUtilizationPercent = 0;
        int validWarehouses = 0;
        for (Warehouse w : allWarehouses) {
            if (w.getCapacity() != null && w.getCapacity() > 0) {
                int util = (w.getCurrentUtilization() != null ? w.getCurrentUtilization() : 0);
                // Note: currentUtilization is already a percentage based on previous refactor
                totalUtilizationPercent += util;
                validWarehouses++;
            }
        }
        int warehouseUtilization = validWarehouses > 0 ? (int) Math.round((double) totalUtilizationPercent / validWarehouses) : 0;

        // Inventory
        List<Inventory> allInventory = inventoryRepository.findAll();
        long lowStockAlerts = allInventory.stream()
                .filter(i -> {
                    int qty = i.getQuantity() != null ? i.getQuantity() : 0;
                    int reorder = i.getReorderLevel() != null ? i.getReorderLevel() : 10;
                    return qty <= reorder;
                })
                .count();

        analytics.put("activeDeliveries", activeDeliveries);
        analytics.put("completedDeliveries", completedDeliveries);
        analytics.put("failedDeliveries", failedDeliveries);
        analytics.put("deliverySuccessRate", deliverySuccessRate);
        analytics.put("activeDrivers", activeDrivers);
        analytics.put("activeWarehouses", activeWarehouses);
        analytics.put("warehouseUtilization", warehouseUtilization);
        analytics.put("lowStockAlerts", lowStockAlerts);

        return analytics;
    }
}
