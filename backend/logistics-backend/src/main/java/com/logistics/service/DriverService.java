package com.logistics.service;

import com.logistics.dto.DriverRequest;
import com.logistics.entity.Driver;
import com.logistics.enums.DriverStatus;
import com.logistics.repository.DriverRepository;
import com.logistics.repository.UserRepository;
import com.logistics.exception.NotFoundException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import com.logistics.cache.CacheNames;

import java.util.List;
import java.util.UUID;
import com.logistics.entity.User;

@Service
public class DriverService {

    @Autowired
private UserRepository userRepository;

    @Autowired
    private DriverRepository driverRepository;

   @CacheEvict(value = CacheNames.DRIVERS_ALL, allEntries = true)
   public Driver createDriver(
        DriverRequest request
)
{
    User user =
            userRepository.findById(
                    request.getUserId()
            )
            .orElseThrow(() ->
                    new NotFoundException(
                            "User not found"
                    )
            );

    Driver driver =
            new Driver();

    driver.setUser(user);

    driver.setVehicleNumber(
            request.getVehicleNumber()
    );

    driver.setVehicleType(
            request.getVehicleType()
    );

    driver.setLicenseNumber(
            request.getLicenseNumber()
    );

    return driverRepository.save(
            driver
    );
}

    @Cacheable(CacheNames.DRIVERS_ALL)
    public List<Driver> getAllDrivers() {

        return driverRepository.findAll();
    }

    @Cacheable(value = CacheNames.DRIVER_BY_ID, key = "#id")
    public Driver getDriverById(UUID id) {

        return driverRepository.findById(id)
                .orElseThrow(() ->
                        new NotFoundException("Driver not found"));
    }

    @Cacheable(CacheNames.DRIVERS_ALL)
    public List<Driver> getAvailableDrivers() {

        return driverRepository.findByStatus(
                DriverStatus.AVAILABLE
        );
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DRIVERS_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DRIVER_BY_ID, key = "#id")
    })
    public Driver updateDriverLocation(
            UUID id,
            Double latitude,
            Double longitude
    ) {

        Driver driver = getDriverById(id);

        driver.setCurrentLatitude(latitude);
        driver.setCurrentLongitude(longitude);

        return driverRepository.save(driver);
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DRIVERS_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DRIVER_BY_ID, key = "#id")
    })
    public Driver updateDriverStatus(
            UUID id,
            DriverStatus status
    ) {

        Driver driver = getDriverById(id);

        driver.setStatus(status);

        return driverRepository.save(driver);
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DRIVERS_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DRIVER_BY_ID, key = "#id")
    })
    public Driver updateDriver(UUID id, DriverRequest request) {
        Driver driver = getDriverById(id);

        if (request.getVehicleNumber() != null) driver.setVehicleNumber(request.getVehicleNumber());
        if (request.getVehicleType() != null) driver.setVehicleType(request.getVehicleType());
        if (request.getLicenseNumber() != null) driver.setLicenseNumber(request.getLicenseNumber());
        if (request.getStatus() != null) driver.setStatus(request.getStatus());

        User user = driver.getUser();
        if (user != null) {
            if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
            if (request.getLastName() != null) user.setLastName(request.getLastName());
            if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
            userRepository.save(user);
        }

        return driverRepository.save(driver);
    }

    @Caching(evict = {
        @CacheEvict(value = CacheNames.DRIVERS_ALL, allEntries = true),
        @CacheEvict(value = CacheNames.DRIVER_BY_ID, key = "#id")
    })
    public void deleteDriver(UUID id) {
        Driver driver = getDriverById(id);
        User user = driver.getUser();
        if (user != null) {
            user.setIsActive(false);
            userRepository.save(user);
        }
        driverRepository.deleteById(id);
    }
}