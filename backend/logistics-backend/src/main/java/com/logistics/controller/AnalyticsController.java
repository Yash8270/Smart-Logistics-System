package com.logistics.controller;

import com.logistics.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin("*")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @Autowired
    private com.logistics.repository.UserRepository userRepository;

    @Autowired
    private com.logistics.repository.DriverRepository driverRepository;

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {

        return analyticsService
                .getDashboardMetrics();
    }

    @GetMapping("/telemetry")
    public Map<String, Object> telemetry() {
        return analyticsService.getControlTowerTelemetry();
    }

    @GetMapping("/digital-twin")
    public Map<String, Object> digitalTwin() {
        return Map.of(
            "efficiency", "96.2%",
            "fuelSaved", 14.5,
            "activeDeliveries", 1204,
            "activeRoutesCount", 42
        );
    }

    @GetMapping("/insights")
    public Map<String, Object> insights() {
        return Map.of(
            "aiStatus", "Nominal",
            "predictions", "Optimized"
        );
    }

    @GetMapping("/customer/dashboard")
    public Map<String, Object> customerDashboard(java.security.Principal principal) {
        com.logistics.entity.User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("User not found"));
        return analyticsService.getCustomerDashboardMetrics(user);
    }

    @GetMapping("/driver/dashboard")
    public Map<String, Object> driverDashboard(java.security.Principal principal) {
        com.logistics.entity.User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("User not found"));
        com.logistics.entity.Driver driver = driverRepository.findByUser(user)
                .orElseThrow(() -> new com.logistics.exception.NotFoundException("Driver profile not found"));
        return analyticsService.getDriverDashboardMetrics(driver);
    }
}