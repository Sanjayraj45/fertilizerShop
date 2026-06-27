-- ===========================
-- DATABASE
-- ===========================

CREATE DATABASE IF NOT EXISTS fertilizer_shop;

USE fertilizer_shop;

-- ===========================
-- USERS
-- ===========================

CREATE TABLE users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(100) UNIQUE NOT NULL,

    password VARCHAR(255) NOT NULL,

    role ENUM('admin','customer') DEFAULT 'customer',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);

-- ===========================
-- CATEGORIES
-- ===========================

CREATE TABLE categories (

    id INT AUTO_INCREMENT PRIMARY KEY,

    category_name VARCHAR(100) NOT NULL,

    image VARCHAR(255)

);

-- ===========================
-- PRODUCTS
-- ===========================

CREATE TABLE products (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    description TEXT,

    price DECIMAL(10,2) NOT NULL,

    stock INT DEFAULT 0,

    image VARCHAR(255),

    category_id INT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL

);

-- ===========================
-- CART
-- ===========================

CREATE TABLE cart (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    product_id INT NOT NULL,

    quantity INT DEFAULT 1,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE CASCADE

);

-- ===========================
-- ORDERS
-- ===========================

CREATE TABLE orders (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    total_amount DECIMAL(10,2),

    status ENUM('Pending','Confirmed','Delivered','Cancelled')
    DEFAULT 'Pending',

    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE

);

-- ===========================
-- ORDER ITEMS
-- ===========================

CREATE TABLE order_items (

    id INT AUTO_INCREMENT PRIMARY KEY,

    order_id INT,

    product_id INT,

    quantity INT,

    price DECIMAL(10,2),

    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE,

    FOREIGN KEY (product_id)
    REFERENCES products(id)
    ON DELETE CASCADE

);

-- ===========================
-- CONTACT MESSAGES
-- ===========================

CREATE TABLE contact_messages (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100),

    email VARCHAR(100),

    subject VARCHAR(150),

    message TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

);


INSERT INTO categories (category_name,image)
VALUES
('Organic','placeholder.jpg'),
('NPK','placeholder.jpg'),
('Urea','placeholder.jpg'),
('Compost','placeholder.jpg'),
('Potash','placeholder.jpg'),
('Micronutrients','placeholder.jpg');


INSERT INTO products
(name,description,price,stock,image,category_id)

VALUES

('Organic Fertilizer',
'Premium organic fertilizer for healthy crops.',
499.00,
50,
'placeholder.jpg',
1),

('NPK Fertilizer',
'Balanced fertilizer for all crops.',
799.00,
40,
'placeholder.jpg',
2),

('Urea',
'High nitrogen fertilizer.',
599.00,
70,
'placeholder.jpg',
3),

('Compost',
'Natural compost for soil enrichment.',
399.00,
30,
'placeholder.jpg',
4),

('Potash',
'Improves crop quality and resistance.',
699.00,
25,
'placeholder.jpg',
5),

('Micronutrients',
'Essential nutrients for plant growth.',
549.00,
35,
'placeholder.jpg',
6);

