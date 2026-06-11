package com.logistics.repository;

import com.logistics.entity.Delivery;
import com.logistics.entity.Driver;
import com.logistics.enums.DeliveryStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DeliveryRepository extends JpaRepository<Delivery, UUID> {

    List<Delivery> findByDriver(Driver driver);

    long countByStatus(DeliveryStatus status);

    List<Delivery> findByStatus(DeliveryStatus status);
    
    List<Delivery> findByStatusOrderByCreatedAtAsc(DeliveryStatus status);
}