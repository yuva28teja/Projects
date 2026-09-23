

-- ─── USERS ─────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─── CATEGORIES ─────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon VARCHAR(10) DEFAULT '🛍️'
) ENGINE=InnoDB;

-- ─── PRODUCTS ─────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2),
    stock INT DEFAULT 0,
    category_id INT,
    image_url TEXT,
    rating DECIMAL(3,2) DEFAULT 4.0,
    reviews_count INT DEFAULT 0,
    badge VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ─── CART ─────────────────────────────
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- ─── ORDERS ─────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    customer_name VARCHAR(255),
    customer_email VARCHAR(255),
    customer_address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─── ORDER ITEMS ─────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
        ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- ─── SEED CATEGORIES ─────────────────────────────
INSERT IGNORE INTO categories (id, name, slug, icon) VALUES
(1,'Electronics', 'electronics', '⚡'),
(2,'Fashion', 'fashion', '👗'),
(3,'Home & Garden', 'home', '🏡'),
(4,'Sports', 'sports', '🏃'),
(5,'Books', 'books', '📚'),
(6,'Beauty', 'beauty', '✨');

-- ─── SEED PRODUCTS ─────────────────────────────
INSERT IGNORE INTO products 
(id, name, description, price, original_price, stock, category_id, image_url, rating, reviews_count, badge) VALUES
(1,'Wireless Noise-Cancelling Headphones','Premium over-ear headphones with 40hr battery life and adaptive noise cancellation.',2999,4999,50,1,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',4.8,2340,'Best Seller'),
(2,'Smart Watch Pro','Health tracking, GPS, AMOLED display, 7-day battery. Water resistant 50m.',8999,12999,30,1,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',4.6,890,'Hot'),
(3,'Mechanical Keyboard RGB','Tactile brown switches, full RGB backlight, compact TKL layout.',3499,4999,80,1,'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',4.7,1120,NULL),
(4,'Premium Linen Shirt','Breathable 100% linen. Perfect for summer. Available in 5 colors.',1299,1899,200,2,'https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=400',4.4,450,'New'),
(5,'Running Shoes Ultra','Lightweight carbon fiber plate, responsive foam. Ideal for marathons.',5999,7999,60,4,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',4.9,3200,'Top Rated'),
(6,'Scented Soy Candle Set','Set of 6 hand-poured soy candles. Burn time 40hrs each.',899,1299,150,3,'https://images.unsplash.com/photo-1603905999048-3b55cbf4c02e?w=400',4.5,670,NULL),
(7,'Yoga Mat Premium','6mm thick non-slip natural rubber. Includes carrying strap.',1999,2799,100,4,'https://images.unsplash.com/photo-1601925228701-5e726ede9c67?w=400',4.6,980,NULL),
(8,'The Art of War - Illustrated','Premium hardcover with 200+ illustrations.',599,899,500,5,'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',4.3,220,NULL),
(9,'Vitamin C Serum 30ml','20% L-Ascorbic Acid with Hyaluronic Acid.',1499,2199,120,6,'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400',4.7,1540,'Best Seller'),
(10,'Portable Bluetooth Speaker','360° sound, 24hr battery, waterproof.',2499,3499,70,1,'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',4.5,760,NULL),
(11,'Linen Curtain Set','Blackout linen curtains, 2 panels.',1799,2499,90,3,'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400',4.4,340,'New'),
(12,'Protein Powder Chocolate','25g protein per serving, whey isolate.',2199,2999,200,4,'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400',4.6,1890,NULL);