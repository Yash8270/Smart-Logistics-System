package com.logistics.service;

import com.logistics.entity.Driver;
import com.logistics.enums.DriverStatus;
import com.logistics.repository.DriverRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DriverAssignmentService {

    @Autowired
    private DriverRepository driverRepository;

    public Driver assignDriver() {

        List<Driver> availableDrivers =
                driverRepository.findByStatus(
                        DriverStatus.AVAILABLE
                );

        if (availableDrivers.isEmpty()) {

            throw new RuntimeException(
                    "No available drivers"
            );
        }

        Driver selectedDriver =
                availableDrivers.get(0);

        selectedDriver.setStatus(
                DriverStatus.ASSIGNED
        );

        return driverRepository.save(
                selectedDriver
        );
    }
}