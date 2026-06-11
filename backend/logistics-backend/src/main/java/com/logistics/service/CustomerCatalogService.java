package com.logistics.service;

import com.logistics.dto.CatalogResponse;
import com.logistics.entity.Inventory;
import com.logistics.entity.Product;
import com.logistics.repository.InventoryRepository;
import com.logistics.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CustomerCatalogService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<CatalogResponse> getCustomerCatalog() {
        List<Inventory> allInventory = inventoryRepository.findAll();
        
        // Group inventory by product
        Map<Product, List<Inventory>> inventoryByProduct = allInventory.stream()
                .collect(Collectors.groupingBy(Inventory::getProduct));
        
        List<CatalogResponse> catalog = new ArrayList<>();
        
        for (Map.Entry<Product, List<Inventory>> entry : inventoryByProduct.entrySet()) {
            Product p = entry.getKey();
            List<Inventory> inventories = entry.getValue();
            
            // Calculate total available quantity (quantity - reservedQuantity)
            long totalAvailable = inventories.stream()
                    .mapToLong(Inventory::getAvailableQuantity)
                    .sum();
                    
            if (totalAvailable > 0) {
                long warehouseCount = inventories.stream()
                        .filter(i -> i.getAvailableQuantity() > 0)
                        .map(i -> i.getWarehouse().getId())
                        .distinct()
                        .count();
                        
                CatalogResponse response = new CatalogResponse(
                        p.getId(),
                        p.getName(),
                        p.getSku(),
                        p.getPrice(),
                        p.getWeight(),
                        p.getCategory(),
                        p.getBrand(),
                        p.getDescription(),
                        totalAvailable,
                        warehouseCount,
                        true
                );
                catalog.add(response);
            }
        }
        
        return catalog;
    }
}
