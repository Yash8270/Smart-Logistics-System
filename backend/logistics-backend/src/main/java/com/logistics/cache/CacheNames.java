package com.logistics.cache;

public final class CacheNames {

    private CacheNames() {
        // Prevent instantiation
    }

    // Deliveries
    public static final String DELIVERY_BY_ID = "delivery_by_id";
    public static final String DELIVERIES_ALL = "deliveries_all";
    public static final String DELIVERIES_BY_DRIVER = "deliveries_by_driver";
    public static final String DELIVERIES_BY_STATUS = "deliveries_by_status";

    // Orders
    public static final String ORDER_BY_ID = "order_by_id";
    public static final String ORDERS_ALL = "orders_all";
    public static final String ORDERS_BY_CUSTOMER = "orders_by_customer";

    // Inventory
    public static final String INVENTORY_ALL = "inventory_all";
    public static final String INVENTORY_BY_WAREHOUSE = "inventory_by_warehouse";

    // Warehouses
    public static final String WAREHOUSE_BY_ID = "warehouse_by_id";
    public static final String WAREHOUSES_ALL = "warehouses_all";

    // Drivers
    public static final String DRIVER_BY_ID = "driver_by_id";
    public static final String DRIVERS_ALL = "drivers_all";

    // Catalog
    public static final String CUSTOMER_CATALOG = "customer_catalog";

    // Analytics & Real-Time Dashboards
    public static final String ANALYTICS_DASHBOARD = "analytics_dashboard";
    public static final String ANALYTICS_TELEMETRY = "analytics_telemetry";
    public static final String CONTROL_TOWER = "control_tower";
    public static final String DIGITAL_TWIN = "digital_twin";
    public static final String ROUTE_METRICS = "route_metrics";

}
