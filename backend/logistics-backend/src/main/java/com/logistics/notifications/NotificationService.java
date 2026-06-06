package com.logistics.notifications;

import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    public void sendOrderCreatedNotification(
            String orderId
    ) {

        System.out.println(
                "Notification Sent For Order: "
                        + orderId
        );
    }
}