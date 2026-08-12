package com.logistics.config;

import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.cache.interceptor.SimpleCacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import com.logistics.cache.CacheNames;

@Configuration
@EnableCaching
public class RedisConfig implements CachingConfigurer {

    private static final Logger logger = LoggerFactory.getLogger(RedisConfig.class);

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        return template;
    }

    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        // Default configuration
        RedisCacheConfiguration defaultConfig = RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(10))
                .disableCachingNullValues();

        // Specific configurations
        Map<String, RedisCacheConfiguration> configMap = new HashMap<>();
        
        // 10 Seconds
        RedisCacheConfiguration sec10Config = defaultConfig.entryTtl(Duration.ofSeconds(10));
        configMap.put(CacheNames.ANALYTICS_DASHBOARD, sec10Config);
        configMap.put(CacheNames.ANALYTICS_TELEMETRY, sec10Config);
        configMap.put(CacheNames.CONTROL_TOWER, sec10Config);
        configMap.put(CacheNames.DIGITAL_TWIN, sec10Config);
        configMap.put(CacheNames.ROUTE_METRICS, sec10Config);

        // 15 Seconds
        RedisCacheConfiguration sec15Config = defaultConfig.entryTtl(Duration.ofSeconds(15));
        configMap.put(CacheNames.DELIVERIES_ALL, sec15Config);
        configMap.put(CacheNames.DELIVERIES_BY_DRIVER, sec15Config);
        configMap.put(CacheNames.DELIVERIES_BY_STATUS, sec15Config);
        configMap.put(CacheNames.INVENTORY_ALL, sec15Config);
        configMap.put(CacheNames.DRIVERS_ALL, sec15Config);

        // 30 Seconds
        RedisCacheConfiguration sec30Config = defaultConfig.entryTtl(Duration.ofSeconds(30));
        configMap.put(CacheNames.ORDERS_ALL, sec30Config);
        configMap.put(CacheNames.ORDERS_BY_CUSTOMER, sec30Config);
        configMap.put(CacheNames.INVENTORY_BY_WAREHOUSE, sec30Config);

        // 5 Minutes
        RedisCacheConfiguration min5Config = defaultConfig.entryTtl(Duration.ofMinutes(5));
        configMap.put(CacheNames.DELIVERY_BY_ID, min5Config);
        configMap.put(CacheNames.ORDER_BY_ID, min5Config);
        configMap.put(CacheNames.DRIVER_BY_ID, min5Config);

        // 10 Minutes
        RedisCacheConfiguration min10Config = defaultConfig.entryTtl(Duration.ofMinutes(10));
        configMap.put(CacheNames.WAREHOUSES_ALL, min10Config);
        configMap.put(CacheNames.CUSTOMER_CATALOG, min10Config);

        // 30 Minutes
        RedisCacheConfiguration min30Config = defaultConfig.entryTtl(Duration.ofMinutes(30));
        configMap.put(CacheNames.WAREHOUSE_BY_ID, min30Config);

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(defaultConfig)
                .withInitialCacheConfigurations(configMap)
                .build();
    }

    @Override
    public CacheErrorHandler errorHandler() {
        return new SimpleCacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException exception, org.springframework.cache.Cache cache, Object key) {
                logger.warn("Redis Cache GET Error on {}: {}", cache.getName(), exception.getMessage());
                // Don't throw exception, just let it fetch from DB
            }

            @Override
            public void handleCachePutError(RuntimeException exception, org.springframework.cache.Cache cache, Object key, Object value) {
                logger.warn("Redis Cache PUT Error on {}: {}", cache.getName(), exception.getMessage());
            }

            @Override
            public void handleCacheEvictError(RuntimeException exception, org.springframework.cache.Cache cache, Object key) {
                logger.warn("Redis Cache EVICT Error on {}: {}", cache.getName(), exception.getMessage());
            }

            @Override
            public void handleCacheClearError(RuntimeException exception, org.springframework.cache.Cache cache) {
                logger.warn("Redis Cache CLEAR Error on {}: {}", cache.getName(), exception.getMessage());
            }
        };
    }
}
