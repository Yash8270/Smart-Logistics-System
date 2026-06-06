package com.logistics.kafka;

import com.logistics.notifications.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
public class KafkaConsumerService {

    @Autowired
    private NotificationService notificationService;

    @KafkaListener(
            topics = "order-events",
            groupId = "smart-logistics"
    )
    public void consume(
            OrderEvent event
    ) {

        notificationService
                .sendOrderCreatedNotification(
                        event.getOrderId()
                );

        System.out.println(
                "Kafka Event Received: "
                        + event.getOrderId()
        );
    }
}