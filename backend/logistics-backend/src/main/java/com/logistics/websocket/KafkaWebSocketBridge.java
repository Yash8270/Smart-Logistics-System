package com.logistics.websocket;

import com.logistics.entity.Delivery;
import com.logistics.entity.Driver;
import com.logistics.entity.Order;
import com.logistics.kafka.dto.DeliveryEvent;
import com.logistics.kafka.dto.LocationEvent;
import com.logistics.kafka.dto.NotificationEvent;
import com.logistics.repository.DeliveryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaWebSocketBridge {

    private static final Logger logger = LoggerFactory.getLogger(KafkaWebSocketBridge.class);

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private DeliveryRepository deliveryRepository;

    @KafkaListener(topics = {"delivery-assigned", "delivery-started", "delivery-completed", "delivery-failed"}, groupId = "smart-logistics-ws-group")
    public void bridgeDeliveryEvents(DeliveryEvent event) {
        logConsume("delivery-events", event.getEventId());
        
        // Broadcast to admins
        messagingTemplate.convertAndSend("/topic/deliveries", event);
        
        // Route to specific driver and customer
        routeDeliveryUpdateToUsers(event.getDeliveryId(), event);
    }

    @KafkaListener(topics = "delivery-location-updated", groupId = "smart-logistics-ws-group")
    public void bridgeLocationEvents(LocationEvent event) {
        logConsume("delivery-location-updated", event.getEventId());
        
        // Broadcast to admins
        messagingTemplate.convertAndSend("/topic/tracking", event);
        
        // Route to specific customer
        routeDeliveryUpdateToUsers(event.getDeliveryId(), event);
    }

    @KafkaListener(topics = {"notification-created", "notification-events"}, groupId = "smart-logistics-ws-group")
    public void bridgeNotificationEvents(NotificationEvent event) {
        logConsume("notification-events", event.getEventId());
        // Currently broadcasts to everyone. In a real system, you'd target specific users.
        messagingTemplate.convertAndSend("/topic/notifications", event);
    }

    private void routeDeliveryUpdateToUsers(String deliveryIdStr, Object payload) {
        try {
            if (deliveryIdStr == null || "N/A".equals(deliveryIdStr)) return;
            UUID deliveryId = UUID.fromString(deliveryIdStr);
            Optional<Delivery> deliveryOpt = deliveryRepository.findById(deliveryId);
            
            if (deliveryOpt.isPresent()) {
                Delivery delivery = deliveryOpt.get();
                
                // Send to Driver
                Driver driver = delivery.getDriver();
                if (driver != null && driver.getUser() != null) {
                    messagingTemplate.convertAndSendToUser(
                            driver.getUser().getEmail(),
                            "/queue/deliveries",
                            payload
                    );
                }
                
                // Send to Customer
                Order order = delivery.getOrder();
                if (order != null && order.getCustomer() != null) {
                    messagingTemplate.convertAndSendToUser(
                            order.getCustomer().getEmail(),
                            "/queue/tracking",
                            payload
                    );
                }
            }
        } catch (Exception e) {
            logger.error("Failed to route delivery event to users", e);
        }
    }

    private void logConsume(String topic, String eventId) {
        logger.info("Consumed Event for WS Bridge | Topic: {} | Group: smart-logistics-ws-group | EventID: {}", topic, eventId);
    }
}
