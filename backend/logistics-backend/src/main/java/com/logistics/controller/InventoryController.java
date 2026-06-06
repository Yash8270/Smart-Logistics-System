package com.logistics.controller;

import com.logistics.entity.Inventory;
import com.logistics.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin("*")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @PostMapping
    public Inventory addInventory(
            @RequestParam UUID warehouseId,
            @RequestParam UUID productId,
            @RequestParam Integer quantity
    ) {

        return inventoryService.addInventory(
                warehouseId,
                productId,
                quantity
        );
    }

    @GetMapping
    public List<Inventory> getAllInventory() {

        return inventoryService.getAllInventory();
    }

    @GetMapping("/{id}")
    public Inventory getInventoryById(
            @PathVariable UUID id
    ) {

        return inventoryService.getInventoryById(
                id
        );
    }

    @PutMapping("/{id}")
    public Inventory updateInventory(
            @PathVariable UUID id,
            @RequestParam Integer quantity
    ) {

        return inventoryService.updateInventory(
                id,
                quantity
        );
    }

    @DeleteMapping("/{id}")
    public String deleteInventory(
            @PathVariable UUID id
    ) {

        inventoryService.deleteInventory(id);

        return "Inventory deleted successfully";
    }
}