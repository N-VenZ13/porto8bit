-- Run this in your portfolio_db database to add the Admin Panel tables
-- Open psql: psql -U postgres -d portfolio_db -f migrate.sql

CREATE TABLE IF NOT EXISTS quests (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    year VARCHAR(10) NOT NULL,
    xp VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}',
    image TEXT NOT NULL DEFAULT '',
    icon VARCHAR(50) DEFAULT 'Star',
    locked BOOLEAN DEFAULT false,
    order_idx INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    label VARCHAR(50) NOT NULL,
    value INTEGER NOT NULL CHECK (value BETWEEN 0 AND 100),
    order_idx INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
