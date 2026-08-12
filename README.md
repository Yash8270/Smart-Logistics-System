# Smart Logistics System - Production Ready Architecture

## System Architecture
This application is built on a highly decoupled, event-driven architecture using:
- **Frontend**: React, Vite, TailwindCSS, STOMP WebSockets
- **Backend**: Spring Boot 3, Spring Security (JWT)
- **Database**: PostgreSQL (Neon Cloud)
- **Message Broker**: Apache Kafka (Upstash)
- **Caching Layer**: Redis (Upstash)

## Deployment Steps & Checklist

### 1. Frontend Setup
Navigate to the `frontend/` directory and create your `.env` file from the template:
```bash
cd frontend
cp .env.example .env
npm install @stomp/stompjs sockjs-client
npm install
npm run build
```
Deploy the `dist/` folder to your preferred CDN (Vercel, AWS S3, Cloudflare Pages).

### 2. Backend Setup
Navigate to the `backend/logistics-backend/` directory and configure environment variables:
```bash
cd backend/logistics-backend
cp .env.example .env
# Edit .env and supply your Neon, Redis, Kafka, and Google OAuth credentials
mvn clean package -DskipTests
```
Deploy the generated `.jar` to your server (AWS EC2, Render, Heroku) ensuring that the production environment variables match your `.env` configuration.

### 3. Kafka Configuration
The following topics must be created in your Kafka cluster prior to launch:
- `order-created`
- `delivery-created`
- `delivery-assigned`
- `delivery-started`
- `delivery-completed`
- `delivery-failed`
- `inventory-updated`
- `warehouse-updated`
- `notification-created`
- `notification-events`
- `delivery-location-updated`

## Resilience Features
- **Redis Fallback**: If Redis crashes, the application intercepts the timeout and automatically falls back to direct PostgreSQL queries.
- **Kafka Resilience**: Uses `@TransactionalEventListener` to prevent event publishing if the database transaction fails. If Kafka is entirely offline, the application continues to function normally (fail-fast is disabled).
- **WebSocket Reconnection**: React uses `@stomp/stompjs` to automatically reconnect to the broker using exponential backoff if the network drops.

## Real-Time Role Routing
- **Admin**: Receives global updates on `/topic/*`.
- **Customer**: Receives private updates on `/user/queue/tracking`.
- **Driver**: Receives private updates on `/user/queue/deliveries`.

Enjoy the production-ready Smart Logistics System!
