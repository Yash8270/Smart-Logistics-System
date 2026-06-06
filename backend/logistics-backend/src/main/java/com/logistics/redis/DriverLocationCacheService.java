package com.logistics.redis;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
public class DriverLocationCacheService {

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    public void saveLocation(
            String driverId,
            Double latitude,
            Double longitude
    ) {

        redisTemplate.opsForHash().put(
                "driver:" + driverId,
                "latitude",
                latitude
        );

        redisTemplate.opsForHash().put(
                "driver:" + driverId,
                "longitude",
                longitude
        );
    }

    public Object getLocation(
            String driverId
    ) {

        return redisTemplate.opsForHash()
                .entries(
                        "driver:" + driverId
                );
    }
}