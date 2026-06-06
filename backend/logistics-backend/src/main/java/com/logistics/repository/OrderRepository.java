package com.logistics.repository;

import com.logistics.entity.Order;
import com.logistics.entity.User;
import com.logistics.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OrderRepository extends JpaRepository<Order, UUID> {

    List<Order> findByCustomer(User customer);

    long countByStatus(OrderStatus status);

    List<Order> findByStatus(OrderStatus status);
}