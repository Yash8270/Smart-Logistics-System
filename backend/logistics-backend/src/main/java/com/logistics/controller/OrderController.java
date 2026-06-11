package com.logistics.controller;

import com.logistics.dto.OrderRequest;
import com.logistics.entity.Order;
import com.logistics.enums.OrderStatus;
import com.logistics.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin("*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private com.logistics.repository.UserRepository userRepository;

    @PostMapping
    public Order createOrder(
            @RequestBody OrderRequest request
    ) {
        return orderService.createOrder(request);
    }

    @GetMapping
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public Order getOrderById(
            @PathVariable UUID id
    ) {
        return orderService.getOrderById(id);
    }

    @GetMapping("/status/{status}")
    public List<Order> getOrdersByStatus(
            @PathVariable OrderStatus status
    ) {
        return orderService.getOrdersByStatus(status);
    }

    @GetMapping("/my-orders")
    public List<Order> getMyOrders(java.security.Principal principal) {
        com.logistics.entity.User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("User not found"));
        return orderService.getOrdersByCustomer(user);
    }
}