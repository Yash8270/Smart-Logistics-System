package com.logistics.repository;

import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.entity.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InventoryRepository
        extends JpaRepository<Inventory, UUID> {

    List<Inventory> findByProductInAndWarehouseIsActiveTrue(
            List<Product> products
    );

    List<Inventory> findByWarehouseAndProductIn(
            Warehouse warehouse,
            List<Product> products
    );

    List<Inventory> findByProduct(
            Product product
    );

    List<Inventory> findByWarehouse(
            Warehouse warehouse
    );

    Optional<Inventory> findByWarehouseAndProduct(
            Warehouse warehouse,
            Product product
    );
}