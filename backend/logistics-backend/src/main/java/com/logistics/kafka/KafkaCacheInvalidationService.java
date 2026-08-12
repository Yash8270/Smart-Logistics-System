package com.logistics.kafka;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.logistics.cache.CacheNames;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaCacheInvalidationService {

    private static final Logger logger = LoggerFactory.getLogger(KafkaCacheInvalidationService.class);

    @Autowired
    private CacheManager cacheManager;

    @Autowired
    private ObjectMapper objectMapper;

    @KafkaListener(topics = {
            "delivery-created", "delivery-assigned", "delivery-started", 
            "delivery-completed", "delivery-failed", "delivery-location-updated"
    }, groupId = "cache-invalidation-group")
    public void onDeliveryEvent(ConsumerRecord<String, String> record) {
        try {
            String topic = record.topic();
            JsonNode payload = objectMapper.readTree(record.value());
            String deliveryId = payload.has("deliveryId") ? payload.get("deliveryId").asText() : null;

            logger.info("Cache Invalidation | Topic: {} | DeliveryID: {}", topic, deliveryId);

            // Specific Entity
            if (deliveryId != null) {
                evictCacheKey(CacheNames.DELIVERY_BY_ID, deliveryId);
            }

            // Collections
            clearCache(CacheNames.DELIVERIES_ALL);
            clearCache(CacheNames.DELIVERIES_BY_DRIVER);
            clearCache(CacheNames.DELIVERIES_BY_STATUS);

            // Analytics
            clearCache(CacheNames.ANALYTICS_DASHBOARD);
            clearCache(CacheNames.CONTROL_TOWER);
            clearCache(CacheNames.DIGITAL_TWIN);
            clearCache(CacheNames.ROUTE_METRICS);

        } catch (Exception e) {
            logger.error("Failed to process delivery event for cache invalidation", e);
        }
    }

    @KafkaListener(topics = {"order-created", "order-updated"}, groupId = "cache-invalidation-group")
    public void onOrderEvent(ConsumerRecord<String, String> record) {
        try {
            String topic = record.topic();
            JsonNode payload = objectMapper.readTree(record.value());
            String orderId = payload.has("orderId") ? payload.get("orderId").asText() : null;

            logger.info("Cache Invalidation | Topic: {} | OrderID: {}", topic, orderId);

            if (orderId != null) {
                evictCacheKey(CacheNames.ORDER_BY_ID, orderId);
            }

            clearCache(CacheNames.ORDERS_ALL);
            clearCache(CacheNames.ORDERS_BY_CUSTOMER);

        } catch (Exception e) {
            logger.error("Failed to process order event for cache invalidation", e);
        }
    }

    @KafkaListener(topics = {"inventory-updated"}, groupId = "cache-invalidation-group")
    public void onInventoryEvent(ConsumerRecord<String, String> record) {
        try {
            logger.info("Cache Invalidation | Topic: inventory-updated");

            clearCache(CacheNames.INVENTORY_ALL);
            clearCache(CacheNames.INVENTORY_BY_WAREHOUSE);
            clearCache(CacheNames.CUSTOMER_CATALOG);
            clearCache(CacheNames.ANALYTICS_DASHBOARD);

        } catch (Exception e) {
            logger.error("Failed to process inventory event for cache invalidation", e);
        }
    }

    @KafkaListener(topics = {"warehouse-updated"}, groupId = "cache-invalidation-group")
    public void onWarehouseEvent(ConsumerRecord<String, String> record) {
        try {
            JsonNode payload = objectMapper.readTree(record.value());
            String warehouseId = payload.has("warehouseId") ? payload.get("warehouseId").asText() : null;

            logger.info("Cache Invalidation | Topic: warehouse-updated | WarehouseID: {}", warehouseId);

            if (warehouseId != null) {
                evictCacheKey(CacheNames.WAREHOUSE_BY_ID, warehouseId);
            }

            clearCache(CacheNames.WAREHOUSES_ALL);
            clearCache(CacheNames.ANALYTICS_DASHBOARD);

        } catch (Exception e) {
            logger.error("Failed to process warehouse event for cache invalidation", e);
        }
    }

    private void clearCache(String cacheName) {
        if (cacheManager != null) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null) {
                cache.clear();
            }
        }
    }

    private void evictCacheKey(String cacheName, Object key) {
        if (cacheManager != null) {
            Cache cache = cacheManager.getCache(cacheName);
            if (cache != null && key != null) {
                cache.evict(key);
            }
        }
    }
}
