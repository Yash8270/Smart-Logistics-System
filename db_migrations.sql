-- PostgreSQL Database Migration
-- Fix: Allow deliveries to be created without an immediate driver assignment

ALTER TABLE deliveries
ALTER COLUMN driver_id DROP NOT NULL;
