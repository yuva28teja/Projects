# LUXE — E-Commerce Project

A full-stack e-commerce application built with **HTML, CSS, JavaScript, Python (Flask), and SQLite**.

---

## 🗂️ Project Structure

```
ecommerce/
├── app.py                  # Flask backend (Python)
├── requirements.txt        # Python dependencies
├── database/
│   └── schema.sql          # SQLite schema + seed data
├── templates/
│   └── index.html          # Main HTML page
└── static/
    ├── css/
    │   └── style.css       # All styles
    └── js/
        └── app.js          # Frontend JavaScript
```

---

## ⚙️ Tech Stack

| Layer      | Technology        |
|------------|-------------------|
| Frontend   | HTML5, CSS3, Vanilla JS |
| Backend    | Python 3 + Flask  |
| Database   | SQLite (via Python sqlite3) |
| Fonts      | Google Fonts (Playfair Display + DM Sans) |

---

## 🚀 Setup & Run

### 1. Install dependencies
```bash
pip install flask
# or
pip install -r requirements.txt
```

### 2. Start the server
```bash
python app.py
```

### 3. Open your browser
```
http://localhost:5000
```

The database is created automatically on first run with sample products.

---

## 🛍️ Features

- **Product Catalog** — Grid layout with images, ratings, prices, badges
- **Categories** — Filter by Electronics, Fashion, Home, Sports, Books, Beauty
- **Search** — Live search with autocomplete suggestions
- **Sorting** — Sort by price, rating, newest
- **Product Modal** — Detailed view with quantity selection
- **Shopping Cart** — Persistent cart drawer, quantity controls
- **Checkout** — Form with order confirmation
- **Discount Display** — Original price, sale price, % discount
- **Stock Management** — Out of stock states, stock reduction on order
- **Skeleton Loaders** — Loading states for products
- **Responsive Design** — Works on mobile and desktop

---

## 📡 API Endpoints

| Method | Endpoint                      | Description            |
|--------|-------------------------------|------------------------|
| GET    | `/api/products`               | List products (filters, pagination) |
| GET    | `/api/products/:id`           | Get single product     |
| GET    | `/api/categories`             | List categories        |
| GET    | `/api/cart`                   | Get cart items         |
| POST   | `/api/cart`                   | Add to cart            |
| PUT    | `/api/cart/:id`               | Update cart item qty   |
| DELETE | `/api/cart/:id`               | Remove cart item       |
| DELETE | `/api/cart/clear`             | Clear cart             |
| POST   | `/api/orders`                 | Place order            |
| GET    | `/api/orders/:id`             | Get order details      |
| GET    | `/api/search/suggestions`     | Autocomplete search    |
| GET    | `/api/stats`                  | Admin stats            |

---

## 🗄️ Database Schema

- **users** — Customer accounts
- **categories** — Product categories with icons
- **products** — Product catalog with pricing, stock, ratings
- **cart** — Session-based cart items
- **orders** — Order records with status
- **order_items** — Line items per order
