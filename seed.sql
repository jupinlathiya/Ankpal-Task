-- Inventory Management System - Seed Data
-- Run: psql -U postgres -d inventory_db -f seed.sql

-- Insert users
-- admin@inventory.com / Admin@123
-- staff@inventory.com / Staff@123
INSERT INTO users (id, name, email, password, role, created_at, updated_at) VALUES
  (1, 'Admin User', 'admin@inventory.com', '$2b$12$6I6L.nTxJz8ZsLRzFAAsQOxwJjPHA5IqRlAolG4yya2GQ4yWUbeQ6', 'admin', NOW(), NOW()),
  (2, 'Staff User', 'staff@inventory.com', '$2b$12$XdGsqnlbnkLf2ezjtZLOAu6hV2uMhMcGSpobV1EAbj1Aj8OCXn/tG', 'staff', NOW(), NOW());

-- Reset sequence for users
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));

-- Insert products
INSERT INTO products (id, name, sku, description, category, unit_price, is_deleted, created_at, updated_at) VALUES
  (1, 'Wireless Mouse', 'ELEC-001', 'Ergonomic wireless mouse with USB receiver', 'Electronics', 29.99, false, NOW(), NOW()),
  (2, 'Mechanical Keyboard', 'ELEC-002', 'RGB mechanical keyboard with Cherry MX switches', 'Electronics', 89.99, false, NOW(), NOW()),
  (3, 'USB-C Hub', 'ELEC-003', '7-in-1 USB-C hub with HDMI and ethernet', 'Electronics', 49.99, false, NOW(), NOW()),
  (4, 'Webcam HD', 'ELEC-004', '1080p HD webcam with built-in microphone', 'Electronics', 59.99, false, NOW(), NOW()),
  (5, 'A4 Paper Pack', 'OFFC-001', '500 sheets A4 white paper 80gsm', 'Office Supplies', 8.99, false, NOW(), NOW()),
  (6, 'Ballpoint Pens (12pk)', 'OFFC-002', 'Blue ballpoint pens box of 12', 'Office Supplies', 5.49, false, NOW(), NOW()),
  (7, 'Sticky Notes Multicolor', 'OFFC-003', '3x3 inch sticky notes, 5 color pack', 'Office Supplies', 4.99, false, NOW(), NOW()),
  (8, 'Standing Desk', 'FURN-001', 'Electric height-adjustable standing desk 60x30 inch', 'Furniture', 449.99, false, NOW(), NOW()),
  (9, 'Ergonomic Office Chair', 'FURN-002', 'Mesh back ergonomic chair with lumbar support', 'Furniture', 299.99, false, NOW(), NOW()),
  (10, 'Monitor Stand', 'FURN-003', 'Dual monitor stand with cable management', 'Furniture', 79.99, false, NOW(), NOW());

-- Reset sequence for products
SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products));

-- Insert stock records
INSERT INTO stock (product_id, quantity, low_stock_threshold, last_updated) VALUES
  (1, 150, 20, NOW()),
  (2, 75, 15, NOW()),
  (3, 200, 25, NOW()),
  (4, 8, 10, NOW()),
  (5, 500, 50, NOW()),
  (6, 300, 30, NOW()),
  (7, 5, 20, NOW()),
  (8, 12, 5, NOW()),
  (9, 18, 5, NOW()),
  (10, 45, 10, NOW());

-- Insert sales
INSERT INTO sales (id, sale_number, status, total_amount, notes, created_by, created_at, updated_at) VALUES
  (1, 'SAL-20240118-0001', 'COMPLETED', 449.85, 'Office supplies for client ABC Corp', 2, '2024-01-18 09:15:00', '2024-01-18 16:00:00'),
  (2, 'SAL-20240122-0001', 'PENDING', 179.97, 'Keyboard order for dept. IT', 2, '2024-01-22 14:30:00', '2024-01-22 14:30:00');

-- Reset sequence for sales
SELECT setval(pg_get_serial_sequence('sales', 'id'), (SELECT MAX(id) FROM sales));

-- Insert sale items
INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES
  (1, 5, 25, 8.99, 224.75),
  (1, 6, 20, 5.49, 109.80),
  (1, 7, 15, 4.99, 74.85),
  (1, 5, 5, 8.09, 40.45),
  (2, 2, 2, 89.99, 179.98);

-- Insert purchases
INSERT INTO purchases (id, purchase_number, status, total_amount, notes, created_by, created_at, updated_at) VALUES
  (1, 'PUR-20240115-0001', 'COMPLETED', 2699.40, 'Monthly restock of electronics', 1, '2024-01-15 10:30:00', '2024-01-15 14:00:00'),
  (2, 'PUR-20240120-0001', 'CONFIRMED', 1349.97, 'Furniture order for new office wing', 1, '2024-01-20 11:00:00', '2024-01-20 11:45:00'),
  (3, 'PUR-20240125-0001', 'CANCELLED', 599.90, 'Cancelled - vendor out of stock', 1, '2024-01-25 08:00:00', '2024-01-25 10:00:00');

-- Reset sequence for purchases
SELECT setval(pg_get_serial_sequence('purchases', 'id'), (SELECT MAX(id) FROM purchases));

-- Insert purchase items
INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price, subtotal) VALUES
  (1, 1, 50, 29.99, 1499.50),
  (1, 3, 20, 49.99, 999.80),
  (1, 4, 10, 20.01, 200.10),
  (2, 8, 2, 449.99, 899.98),
  (2, 9, 1, 299.99, 299.99),
  (2, 10, 2, 75.00, 150.00),
  (3, 4, 10, 59.99, 599.90);

