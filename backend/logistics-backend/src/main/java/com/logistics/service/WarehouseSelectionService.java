package com.logistics.service;

import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.entity.Warehouse;
import com.logistics.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WarehouseSelectionService {

    @Autowired
    private InventoryRepository inventoryRepository;

    public Warehouse findWarehouseWithStock(
            Product product,
            Integer requiredQuantity
    ) {

        List<Inventory> inventories =
                inventoryRepository.findAll();

        for (Inventory inventory : inventories) {

            if (
                    inventory.getProduct().getId()
                            .equals(product.getId())
                            &&
                    inventory.getAvailableQuantity()
                            >= requiredQuantity
            ) {
                return inventory.getWarehouse();
            }
        }

        throw new RuntimeException(
                "No warehouse has sufficient stock"
        );
    }
}