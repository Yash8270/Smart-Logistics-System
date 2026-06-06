-- QUERY TRUNCATED
-- =========================================================
-- DATABASE CREATION
-- =========================================================

CREATE DATABASE SMART_LOGISTICS;

-- =========================================================
-- CONNECT TO DATABASE
-- (For Neon SQL Editor this is usually automatic)
-- =========================================================

-- \c SMART_LOGISTICS;

-- =========================================================
-- ENABLE EXTENSIONS
-- =========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================
-- ENUM TYPES
-- =========================================================

CREATE TYPE user_role AS ENUM (
    'CUSTOMER',
    'DRIVER',
    'ADMIN'
);

CREATE TYPE driver_status AS ENUM (
    'AVAILABLE',
    'BUSY',
    'OFFLINE'
);

CREATE TYPE order_status AS ENUM (
    'PENDING',
    'ASSIGNED',
    'PICKED_UP',
    'IN_TRANSIT',
    'DELIVERED',
    'CANCELLED'
);

CREATE TYPE delivery_status AS ENUM (
    'CREATED',
    'ASSIGNED',
    'STARTED',
    'COMPLETED',
    'FAILED'
);

-- =========================================================
-- USERS TABLE
-- =========================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,

    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,

    phone_number VARCHAR(20) UNIQUE,

    role user_role NOT NULL DEFAULT 'CUSTOMER',

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- DRIVERS TABLE
-- =========================================================

CREATE TABLE drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID UNIQUE NOT NULL,

    vehicle_number VARCHAR(50) NOT NULL,
    vehicle_type VARCHAR(50),

    license_number VARCHAR(100) UNIQUE NOT NULL,

    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,

    status driver_status DEFAULT 'OFFLINE',

    is_available BOOLEAN DEFAULT TRUE,

    total_deliveries INTEGER DEFAULT 0,
    rating DOUBLE PRECISION DEFAULT 5.0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_driver_user
        FOREIGN KEY(user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- =========================================================
-- WAREHOUSES TABLE
-- =========================================================

CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    name VARCHAR(255) NOT NULL,

    address TEXT NOT NULL,

    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),

    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,

    capacity INTEGER DEFAULT 0,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- ORDERS TABLE
-- =========================================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    customer_id UUID NOT NULL,

    warehouse_id UUID,

    pickup_address TEXT NOT NULL,
    pickup_latitude DOUBLE PRECISION,
    pickup_longitude DOUBLE PRECISION,

    delivery_address TEXT NOT NULL,
    delivery_latitude DOUBLE PRECISION,
    delivery_longitude DOUBLE PRECISION,

    package_weight DOUBLE PRECISION,
    package_description TEXT,

    status order_status DEFAULT 'PENDING',

    estimated_delivery_time TIMESTAMP,
    actual_delivery_time TIMESTAMP,

    delivery_fee DOUBLE PRECISION DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_order_customer
        FOREIGN KEY(customer_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_order_warehouse
        FOREIGN KEY(warehouse_id)
        REFERENCES warehouses(id)
        ON DELETE SET NULL
);

-- =========================================================
-- DELIVERIES TABLE
-- =========================================================

CREATE TABLE deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    order_id UUID UNIQUE NOT NULL,

    driver_id UUID NOT NULL,

    warehouse_id UUID,

    route_distance_km DOUBLE PRECISION,
    estimated_time_minutes INTEGER,

    started_at TIMESTAMP,
    completed_at TIMESTAMP,

    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,

    status delivery_status DEFAULT 'CREATED',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_delivery_order
        FOREIGN KEY(order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_delivery_driver
        FOREIGN KEY(driver_id)
        REFERENCES drivers(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_delivery_warehouse
        FOREIGN KEY(warehouse_id)
        REFERENCES warehouses(id)
        ON DELETE SET NULL
);

-- =========================================================
-- DELIVERY TRACKING TABLE
-- =========================================================

CREATE TABLE delivery_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    delivery_id UUID NOT NULL,

    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,

    speed DOUBLE PRECISION,
    heading DOUBLE PRECISION,

    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_tracking_delivery
        FOREIGN KEY(delivery_id)
        REFERENCES deliveries(id)
        ON DELETE CASCADE
);

-- =========================================================
-- NOTIFICATIONS TABLE
-- =========================================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    user_id UUID NOT NULL,

    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_user
        FOREIGN KEY(user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- =========================================================
-- ROUTE CACHE TABLE
-- =========================================================

CREATE TABLE route_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    source_latitude DOUBLE PRECISION NOT NULL,
    source_longitude DOUBLE PRECISION NOT NULL,

    destination_latitude DOUBLE PRECISION NOT NULL,
    destination_longitude DOUBLE PRECISION NOT NULL,

    distance_km DOUBLE PRECISION,
    estimated_time_minutes INTEGER,

    route_data JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- ANALYTICS TABLE
-- =========================================================

CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    total_orders INTEGER DEFAULT 0,
    completed_orders INTEGER DEFAULT 0,
    cancelled_orders INTEGER DEFAULT 0,

    active_drivers INTEGER DEFAULT 0,

    total_revenue DOUBLE PRECISION DEFAULT 0,

    average_delivery_time DOUBLE PRECISION DEFAULT 0,

    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- INDEXES
-- =========================================================

CREATE INDEX idx_users_email
ON users(email);

CREATE INDEX idx_users_role
ON users(role);

CREATE INDEX idx_drivers_status
ON drivers(status);

CREATE INDEX idx_orders_status
ON orders(status);

CREATE INDEX idx_orders_customer
ON orders(customer_id);

CREATE INDEX idx_deliveries_driver
ON deliveries(driver_id);

CREATE INDEX idx_deliveries_status
ON deliveries(status);

CREATE INDEX idx_tracking_delivery
ON delivery_tracking(delivery_id);

CREATE INDEX idx_tracking_recorded_at
ON delivery_tracking(recorded_at);

CREATE INDEX idx_notifications_user
ON notifications(user_id);

-- =========================================================
-- UPDATED_AT FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =========================================================
-- TRIGGERS
-- =========================================================

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drivers_updated_at
BEFORE UPDATE ON drivers
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_warehouses_updated_at
BEFORE UPDATE ON warehouses
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at
BEFORE UPDATE ON deliveries
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();