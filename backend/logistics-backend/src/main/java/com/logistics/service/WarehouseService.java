package com.logistics.service;

import com.logistics.entity.Warehouse;
import com.logistics.exception.NotFoundException;
import com.logistics.repository.WarehouseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import com.logistics.cache.CacheNames;

import java.util.List;
import java.util.UUID;

@Service
public class WarehouseService {

    @Autowired
    private WarehouseRepository warehouseRepository;

    @CacheEvict(value = CacheNames.WAREHOUSES_ALL, allEntries = true)
    public Warehouse createWarehouse(Warehouse warehouse) {

        return warehouseRepository.save(warehouse);
    }

    @Cacheable(CacheNames.WAREHOUSES_ALL)
    public List<Warehouse> getAllWarehouses() {

        return warehouseRepository.findAll();
    }

    @Cacheable(value = CacheNames.WAREHOUSE_BY_ID, key = "#id")
    public Warehouse getWarehouseById(UUID id) {

        return warehouseRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Warehouse not found"));
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.WAREHOUSES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.WAREHOUSE_BY_ID, key = "#id")
    })
    public Warehouse updateWarehouse(
            UUID id,
            Warehouse updatedWarehouse
    ) {

        Warehouse warehouse = getWarehouseById(id);

        warehouse.setName(updatedWarehouse.getName());
        warehouse.setAddress(updatedWarehouse.getAddress());
        warehouse.setCity(updatedWarehouse.getCity());
        warehouse.setState(updatedWarehouse.getState());
        warehouse.setCountry(updatedWarehouse.getCountry());

        warehouse.setLatitude(updatedWarehouse.getLatitude());
        warehouse.setLongitude(updatedWarehouse.getLongitude());

        warehouse.setCapacity(updatedWarehouse.getCapacity());

        warehouse.setIsActive(updatedWarehouse.getIsActive());

        return warehouseRepository.save(warehouse);
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.WAREHOUSES_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.WAREHOUSE_BY_ID, key = "#id")
    })
    public void deleteWarehouse(UUID id) {

        warehouseRepository.deleteById(id);
    }
}