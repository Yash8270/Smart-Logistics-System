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
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import com.logistics.cache.CacheNames;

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

    @Caching(evict = {
        @CacheEvict(value = CacheNames.INVENTORY_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.INVENTORY_BY_WAREHOUSE, allEntries = true)
    })
    public Inventory addInventory(
            com.logistics.dto.InventoryRequest request
    ) {

        Warehouse warehouse =
                warehouseRepository.findById(request.getWarehouseId())
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Warehouse not found"
                                ));

        Product product =
                productRepository.findById(request.getProductId())
                        .orElseThrow(() ->
                                new NotFoundException(
                                        "Product not found"
                                ));

        Inventory inventory =
                new Inventory();

        inventory.setWarehouse(warehouse);
        inventory.setProduct(product);
        inventory.setQuantity(request.getQuantity() != null ? request.getQuantity() : 0);
        inventory.setReservedQuantity(request.getReservedQuantity() != null ? request.getReservedQuantity() : 0);
        inventory.setReorderLevel(request.getReorderLevel() != null ? request.getReorderLevel() : 10);

        Inventory savedInventory = inventoryRepository.save(inventory);
        updateWarehouseUtilization(warehouse);
        return savedInventory;
    }

    @Cacheable(CacheNames.INVENTORY_ALL)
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

    @Caching(evict = {
        @CacheEvict(value = CacheNames.INVENTORY_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.INVENTORY_BY_WAREHOUSE, allEntries = true)
    })
    public Inventory updateInventory(
            UUID id,
            com.logistics.dto.InventoryRequest request
    ) {

        Inventory inventory =
                getInventoryById(id);

        if (request.getQuantity() != null) inventory.setQuantity(request.getQuantity());
        if (request.getReservedQuantity() != null) inventory.setReservedQuantity(request.getReservedQuantity());
        if (request.getReorderLevel() != null) inventory.setReorderLevel(request.getReorderLevel());

        Inventory savedInventory = inventoryRepository.save(inventory);
        updateWarehouseUtilization(inventory.getWarehouse());
        return savedInventory;
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.INVENTORY_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.INVENTORY_BY_WAREHOUSE, allEntries = true)
    })
    public void deleteInventory(
            UUID id
    ) {
        Inventory inventory = getInventoryById(id);
        Warehouse warehouse = inventory.getWarehouse();
        inventoryRepository.deleteById(id);
        updateWarehouseUtilization(warehouse);
    }

    private void updateWarehouseUtilization(Warehouse warehouse) {
        List<Inventory> inventories = inventoryRepository.findByWarehouse(warehouse);
        int totalQuantity = inventories.stream()
                .mapToInt(i -> i.getQuantity() != null ? i.getQuantity() : 0)
                .sum();
        int util = warehouse.getCapacity() > 0 ? (totalQuantity * 100) / warehouse.getCapacity() : 0;
        warehouse.setCurrentCapacity(totalQuantity);
        warehouse.setCurrentUtilization(util);
        warehouseRepository.save(warehouse);
    }
}