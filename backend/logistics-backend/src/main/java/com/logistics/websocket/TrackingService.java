package com.logistics.websocket;

import com.logistics.redis.DriverLocationCacheService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class TrackingService {

    @Autowired
    private DriverLocationCacheService cacheService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void updateLocation(
            TrackingMessage message
    ) {

        cacheService.saveLocation(
                message.getDeliveryId(),
                message.getLatitude(),
                message.getLongitude()
        );

        messagingTemplate.convertAndSend(
                "/topic/location",
                message
        );
    }
}