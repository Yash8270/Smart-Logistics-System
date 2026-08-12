package com.logistics.kafka;

import com.logistics.kafka.dto.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaConsumerService {

    private static final Logger logger = LoggerFactory.getLogger(KafkaConsumerService.class);

    // This service handles non-WebSocket consumption tasks (like analytics/notifications triggers)
    
    @KafkaListener(topics = "order-created", groupId = "smart-logistics-group")
    public void consumeOrderCreated(com.logistics.kafka.dto.OrderEvent event) {
        logConsume("order-created", event.getEventId());
        // e.g., create an internal Notification entity or trigger an email
    }

    @KafkaListener(topics = "inventory-updated", groupId = "smart-logistics-group")
    public void consumeInventoryUpdated(InventoryEvent event) {
        logConsume("inventory-updated", event.getEventId());
        // Internal analytics sync
    }

    @KafkaListener(topics = "warehouse-updated", groupId = "smart-logistics-group")
    public void consumeWarehouseUpdated(WarehouseEvent event) {
        logConsume("warehouse-updated", event.getEventId());
        // Internal analytics sync
    }

    private void logConsume(String topic, String eventId) {
        logger.info("Consumed Event | Topic: {} | Group: smart-logistics-group | EventID: {}", topic, eventId);
    }
}