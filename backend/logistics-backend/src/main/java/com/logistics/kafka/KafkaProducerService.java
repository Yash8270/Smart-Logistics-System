package com.logistics.kafka;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class KafkaProducerService {

    private static final String TOPIC =
            "order-events";

    @Autowired
    private KafkaTemplate<String, Object>
            kafkaTemplate;

    public void publishOrderCreated(
            String orderId
    ) {

        OrderEvent event =
                new OrderEvent(
                        "ORDER_CREATED",
                        orderId
                );

        kafkaTemplate.send(
                TOPIC,
                event
        );
    }
}