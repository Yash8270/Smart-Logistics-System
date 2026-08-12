package com.logistics.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.data.redis.cache.RedisCache;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/cache")
@CrossOrigin("*")
public class CacheAdminController {

    @Autowired
    private CacheManager cacheManager;

    @GetMapping("/stats")
    public List<Map<String, Object>> getCacheStatistics() {
        List<Map<String, Object>> statsList = new ArrayList<>();

        if (cacheManager != null && cacheManager.getCacheNames() != null) {
            for (String cacheName : cacheManager.getCacheNames()) {
                Map<String, Object> stat = new HashMap<>();
                stat.put("cacheName", cacheName);

                Cache cache = cacheManager.getCache(cacheName);
                if (cache != null && cache instanceof RedisCache) {
                    RedisCache redisCache = (RedisCache) cache;
                    // In this version of Spring Data Redis, statistics are not natively exposed without Micrometer.
                    // We will just expose the cache name and type.
                    stat.put("type", "RedisCache");
                }
                statsList.add(stat);
            }
        }
        return statsList;
    }
}
