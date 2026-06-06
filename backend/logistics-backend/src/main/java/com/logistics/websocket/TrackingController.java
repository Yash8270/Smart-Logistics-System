package com.logistics.websocket;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
public class TrackingController {

    @Autowired
    private TrackingService trackingService;

    @MessageMapping("/location")
    public void updateLocation(
            TrackingMessage message
    ) {

        trackingService.updateLocation(
                message
        );
    }
}