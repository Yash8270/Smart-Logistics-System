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
            @RequestBody com.logistics.dto.InventoryRequest request
    ) {

        return inventoryService.addInventory(
                request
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
            @RequestBody com.logistics.dto.InventoryRequest request
    ) {

        return inventoryService.updateInventory(
                id,
                request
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