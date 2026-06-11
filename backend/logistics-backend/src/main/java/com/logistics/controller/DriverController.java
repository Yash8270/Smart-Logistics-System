package com.logistics.controller;

import com.logistics.dto.DriverLocationUpdate;
import com.logistics.entity.Driver;
import com.logistics.enums.DriverStatus;
import com.logistics.service.DriverService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.logistics.dto.DriverRequest;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin("*")
public class DriverController {

    @Autowired
    private DriverService driverService;

    @PostMapping
    public Driver createDriver(
            @RequestBody DriverRequest request
    ) {

        return driverService.createDriver(request);
    }

    @PutMapping("/{id}")
    public Driver updateDriver(
            @PathVariable UUID id,
            @RequestBody DriverRequest request
    ) {
        return driverService.updateDriver(id, request);
    }

    @GetMapping
    public List<Driver> getAllDrivers() {

        return driverService.getAllDrivers();
    }

    @GetMapping("/{id}")
    public Driver getDriverById(
            @PathVariable UUID id
    ) {

        return driverService.getDriverById(id);
    }

    @GetMapping("/available")
    public List<Driver> getAvailableDrivers() {

        return driverService.getAvailableDrivers();
    }

    @PutMapping("/{id}/location")
    public Driver updateLocation(
            @PathVariable UUID id,
            @RequestBody DriverLocationUpdate request
    ) {

        return driverService.updateDriverLocation(
                id,
                request.getLatitude(),
                request.getLongitude()
        );
    }

    @PutMapping("/{id}/status")
    public Driver updateStatus(
            @PathVariable UUID id,
            @RequestParam DriverStatus status
    ) {

        return driverService.updateDriverStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public String deleteDriver(
            @PathVariable UUID id
    ) {

        driverService.deleteDriver(id);

        return "Driver deleted successfully";
    }
}