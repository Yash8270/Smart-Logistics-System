package com.logistics.kafka;

import com.logistics.kafka.dto.*;
import com.logistics.kafka.event.TransactionalKafkaEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaProducerService {

    private static final Logger logger = LoggerFactory.getLogger(KafkaProducerService.class);

    @Autowired(required = false)
    private KafkaTemplate<String, Object> kafkaTemplate;

    @Autowired
    private ApplicationEventPublisher eventPublisher;



    // The services call these methods synchronously, but they just publish an internal Spring event.
    public void publishOrderCreated(String orderId, String customerId) {
        com.logistics.kafka.dto.OrderEvent event = new com.logistics.kafka.dto.OrderEvent(orderId, customerId);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "order-created", event, orderId));
    }

    public void publishDeliveryCreated(String deliveryId, String orderId) {
        DeliveryEvent event = new DeliveryEvent(deliveryId, null, "CREATED", null);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-created", event, deliveryId));
    }

    public void publishDeliveryAssigned(String deliveryId, String driverId) {
        DeliveryEvent event = new DeliveryEvent(deliveryId, driverId, "ASSIGNED", null);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-assigned", event, deliveryId));
    }

    public void publishDeliveryStarted(String deliveryId, String driverId) {
        DeliveryEvent event = new DeliveryEvent(deliveryId, driverId, "STARTED", null);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-started", event, deliveryId));
    }

    public void publishDeliveryCompleted(String deliveryId, String driverId) {
        DeliveryEvent event = new DeliveryEvent(deliveryId, driverId, "COMPLETED", null);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-completed", event, deliveryId));
    }

    public void publishDeliveryFailed(String deliveryId, String driverId) {
        DeliveryEvent event = new DeliveryEvent(deliveryId, driverId, "FAILED", null);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-failed", event, deliveryId));
    }

    public void publishDeliveryLocationUpdated(String deliveryId, Double latitude, Double longitude) {
        LocationEvent event = new LocationEvent(deliveryId, latitude, longitude);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "delivery-location-updated", event, deliveryId));
    }

    public void publishInventoryUpdated(String warehouseId, String productId, Integer quantity) {
        InventoryEvent event = new InventoryEvent(warehouseId, productId, quantity);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "inventory-updated", event, warehouseId));
    }

    public void publishWarehouseUpdated(String warehouseId, Integer currentUtilization) {
        WarehouseEvent event = new WarehouseEvent(warehouseId, currentUtilization);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "warehouse-updated", event, warehouseId));
    }

    public void publishNotificationCreated(String message, String type) {
        NotificationEvent event = new NotificationEvent(message, type);
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "notification-created", event, "N/A"));
        eventPublisher.publishEvent(new TransactionalKafkaEvent(this, "notification-events", event, "N/A"));
    }

    // This listener only fires AFTER the database transaction commits successfully.
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleTransactionalKafkaEvent(TransactionalKafkaEvent event) {
        sendEvent(event.getTopic(), event.getPayload(), event.getEntityId());
    }

    private void sendEvent(String topic, BaseEvent event, String entityId) {
        if (kafkaTemplate == null) {
            logger.warn("KafkaTemplate is null. Skipping publish for topic: {}", topic);
            return;
        }

        CompletableFuture.runAsync(() -> {
            try {
                kafkaTemplate.send(topic, event);
                logger.info("Published Event | Topic: {} | EventID: {} | EntityID: {} | Timestamp: {}", 
                    topic, event.getEventId(), entityId, event.getTimestamp());
            } catch (Exception e) {
                logger.error("Failed to publish event to topic {}: {}", topic, e.getMessage());
            }
        });
    }


}