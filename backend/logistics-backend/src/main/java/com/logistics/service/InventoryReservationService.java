package com.logistics.service;

import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.entity.Warehouse;
import com.logistics.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class InventoryReservationService {

    @Autowired
    private InventoryRepository inventoryRepository;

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

        return inventoryRepository.save(
                inventory
        );
    }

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

        return inventoryRepository.save(
                inventory
        );
    }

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

        return inventoryRepository.save(
                inventory
        );
    }
}