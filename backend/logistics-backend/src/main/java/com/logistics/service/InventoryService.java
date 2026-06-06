package com.logistics.service;

import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.entity.Warehouse;
import com.logistics.repository.InventoryRepository;
import com.logistics.repository.ProductRepository;
import com.logistics.repository.WarehouseRepository;
import com.logistics.exception.NotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private WarehouseRepository warehouseRepository;

    public Inventory addInventory(
            UUID warehouseId,
            UUID productId,
            Integer quantity
    ) {

        Warehouse warehouse =
                warehouseRepository.findById(warehouseId)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Warehouse not found"
                                ));

        Product product =
                productRepository.findById(productId)
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Product not found"
                                ));

        Inventory inventory =
                new Inventory();

        inventory.setWarehouse(warehouse);
        inventory.setProduct(product);
        inventory.setQuantity(quantity);

        return inventoryRepository.save(
                inventory
        );
    }

    public List<Inventory> getAllInventory() {

        return inventoryRepository.findAll();
    }

    public Inventory getInventoryById(
            UUID id
    ) {

        return inventoryRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException(
                                "Inventory not found"
                        ));
    }

    public Inventory updateInventory(
            UUID id,
            Integer quantity
    ) {

        Inventory inventory =
                getInventoryById(id);

        inventory.setQuantity(quantity);

        return inventoryRepository.save(
                inventory
        );
    }

    public void deleteInventory(
            UUID id
    ) {

        inventoryRepository.deleteById(id);
    }
}