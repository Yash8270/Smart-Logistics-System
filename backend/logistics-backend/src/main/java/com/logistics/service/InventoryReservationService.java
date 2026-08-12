package com.logistics.service;

import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.entity.Warehouse;
import com.logistics.repository.InventoryRepository;
import com.logistics.repository.WarehouseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import com.logistics.kafka.KafkaProducerService;

@Service
public class InventoryReservationService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Transactional
    public Inventory reserveInventory(
            Warehouse warehouse,
            Product product,
            Integer requestedQuantity
    ) {

        Inventory inventory = inventoryRepository
                .findByWarehouseAndProduct(
                        warehouse,
                        product
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found"
                        )
                );

        Integer availableQuantity =
                inventory.getAvailableQuantity();

        if (availableQuantity < requestedQuantity) {

            throw new RuntimeException(
                    "Insufficient inventory. Available: "
                            + availableQuantity
                            + ", Requested: "
                            + requestedQuantity
            );
        }

        inventory.setReservedQuantity(
                inventory.getReservedQuantity()
                        + requestedQuantity
        );

        Inventory savedInventory = inventoryRepository.save(
                inventory
        );
        kafkaProducerService.publishInventoryUpdated(warehouse.getId().toString(), product.getId().toString(), savedInventory.getQuantity());
        return savedInventory;
    }

    @Transactional
    public Inventory releaseReservation(
            Warehouse warehouse,
            Product product,
            Integer quantity
    ) {

        Inventory inventory = inventoryRepository
                .findByWarehouseAndProduct(
                        warehouse,
                        product
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found"
                        )
                );

        int newReservedQuantity =
                inventory.getReservedQuantity()
                        - quantity;

        inventory.setReservedQuantity(
                Math.max(newReservedQuantity, 0)
        );

        Inventory savedInventory = inventoryRepository.save(
                inventory
        );
        kafkaProducerService.publishInventoryUpdated(warehouse.getId().toString(), product.getId().toString(), savedInventory.getQuantity());
        return savedInventory;
    }

    @Transactional
    public Inventory confirmInventoryUsage(
            Warehouse warehouse,
            Product product,
            Integer quantity
    ) {

        Inventory inventory = inventoryRepository
                .findByWarehouseAndProduct(
                        warehouse,
                        product
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Inventory not found"
                        )
                );

        if (inventory.getReservedQuantity() < quantity) {

            throw new RuntimeException(
                    "Reserved quantity is less than requested quantity"
            );
        }

        if (inventory.getQuantity() < quantity) {

            throw new RuntimeException(
                    "Not enough inventory available"
            );
        }

        inventory.setQuantity(
                inventory.getQuantity()
                        - quantity
        );

        inventory.setReservedQuantity(
                inventory.getReservedQuantity()
                        - quantity
        );

        Inventory savedInventory = inventoryRepository.save(
                inventory
        );

        updateWarehouseUtilization(warehouse);
        kafkaProducerService.publishInventoryUpdated(warehouse.getId().toString(), product.getId().toString(), savedInventory.getQuantity());
        return savedInventory;
    }

    private void updateWarehouseUtilization(Warehouse warehouse) {
        List<Inventory> inventories = inventoryRepository.findByWarehouse(warehouse);
        int totalQuantity = inventories.stream()
                .mapToInt(i -> i.getQuantity() != null ? i.getQuantity() : 0)
                .sum();
        int util = warehouse.getCapacity() > 0 ? (totalQuantity * 100) / warehouse.getCapacity() : 0;
        warehouse.setCurrentCapacity(totalQuantity);
        warehouse.setCurrentUtilization(util);
        Warehouse savedWarehouse = warehouseRepository.save(warehouse);
        kafkaProducerService.publishWarehouseUpdated(savedWarehouse.getId().toString(), util);
    }
}