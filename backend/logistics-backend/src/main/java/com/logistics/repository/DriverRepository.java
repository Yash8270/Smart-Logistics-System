package com.logistics.repository;

import com.logistics.entity.Driver;
import com.logistics.enums.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DriverRepository extends JpaRepository<Driver, UUID> {

    List<Driver> findByStatus(DriverStatus status);
    long countByStatus(DriverStatus status);
}