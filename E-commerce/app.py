# from flask import Flask, request, jsonify, send_from_directory, session
# import mysql.connector
# import os
# import uuid

# app = Flask(__name__, static_folder='static', template_folder='templates')
# app.secret_key = 'ecommerce-secret-key-2024'

# # ─── MySQL Connection ─────────────────────────────

# def get_db():
#     return mysql.connector.connect(
#         host="localhost",
#         user="root",
#         password="Yuvateja125@",   # 🔴 change this
#         database="ecommerce"
#     )

# def get_session_id():
#     if 'session_id' not in session:
#         session['session_id'] = str(uuid.uuid4())
#     return session['session_id']

# # ─── Serve Frontend ─────────────────────────────

# @app.route('/')
# def index():
#     return send_from_directory('templates', 'index.html')

# @app.route('/static/<path:path>')
# def static_files(path):
#     return send_from_directory('static', path)

# # ─── Products API ─────────────────────────────

# @app.route('/api/products', methods=['GET'])
# def get_products():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)

#     category = request.args.get('category', '')
#     search = request.args.get('search', '')
#     sort = request.args.get('sort', 'id')
#     page = int(request.args.get('page', 1))
#     limit = int(request.args.get('limit', 12))
#     offset = (page - 1) * limit

#     query = '''
#         SELECT p.*, c.name as category_name, c.slug as category_slug
#         FROM products p
#         LEFT JOIN categories c ON p.category_id = c.id
#         WHERE 1=1
#     '''
#     params = []

#     if category and category != 'all':
#         query += ' AND c.slug = %s'
#         params.append(category)

#     if search:
#         query += ' AND (p.name LIKE %s OR p.description LIKE %s)'
#         params.extend([f'%{search}%', f'%{search}%'])

#     sort_map = {
#         'price_asc': 'p.price ASC',
#         'price_desc': 'p.price DESC',
#         'rating': 'p.rating DESC',
#         'newest': 'p.created_at DESC',
#         'id': 'p.id ASC'
#     }

#     query += f' ORDER BY {sort_map.get(sort)} LIMIT %s OFFSET %s'
#     params.extend([limit, offset])

#     cursor.execute(query, params)
#     products = cursor.fetchall()

#     cursor.execute("SELECT COUNT(*) as total FROM products")
#     total = cursor.fetchone()['total']

#     conn.close()

#     return jsonify({
#         'products': products,
#         'total': total,
#         'page': page,
#         'pages': (total + limit - 1) // limit
#     })

# @app.route('/api/products/<int:product_id>')
# def get_product(product_id):
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)

#     cursor.execute('''
#         SELECT p.*, c.name as category_name
#         FROM products p
#         LEFT JOIN categories c ON p.category_id = c.id
#         WHERE p.id = %s
#     ''', (product_id,))
    
#     product = cursor.fetchone()
#     conn.close()

#     if not product:
#         return jsonify({'error': 'Product not found'}), 404

#     return jsonify(product)

# @app.route('/api/categories')
# def get_categories():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)

#     cursor.execute('''
#         SELECT c.*, COUNT(p.id) as product_count
#         FROM categories c
#         LEFT JOIN products p ON p.category_id = c.id
#         GROUP BY c.id
#     ''')

#     cats = cursor.fetchall()
#     conn.close()

#     return jsonify(cats)

# # ─── Cart API ─────────────────────────────

# @app.route('/api/cart')
# def get_cart():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)
#     sid = get_session_id()

#     cursor.execute('''
#         SELECT c.id, c.quantity, p.id as product_id,
#                p.name, p.price, p.image_url, p.stock
#         FROM cart c
#         JOIN products p ON c.product_id = p.id
#         WHERE c.session_id = %s
#     ''', (sid,))

#     items = cursor.fetchall()
#     conn.close()

#     return jsonify(items)

# @app.route('/api/cart', methods=['POST'])
# def add_to_cart():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)
#     sid = get_session_id()
#     data = request.get_json()

#     product_id = data.get('product_id')
#     quantity = data.get('quantity', 1)

#     cursor.execute('SELECT * FROM products WHERE id = %s', (product_id,))
#     product = cursor.fetchone()

#     if not product:
#         return jsonify({'error': 'Product not found'}), 404

#     cursor.execute('SELECT * FROM cart WHERE session_id=%s AND product_id=%s', (sid, product_id))
#     existing = cursor.fetchone()

#     if existing:
#         cursor.execute('UPDATE cart SET quantity=%s WHERE id=%s',
#                        (existing['quantity'] + quantity, existing['id']))
#     else:
#         cursor.execute('INSERT INTO cart (session_id, product_id, quantity) VALUES (%s,%s,%s)',
#                        (sid, product_id, quantity))

#     conn.commit()
#     conn.close()

#     return jsonify({'message': 'Added to cart'})

# @app.route('/api/cart/<int:cart_id>', methods=['DELETE'])
# def remove_cart(cart_id):
#     conn = get_db()
#     cursor = conn.cursor()

#     cursor.execute('DELETE FROM cart WHERE id=%s', (cart_id,))
#     conn.commit()
#     conn.close()

#     return jsonify({'message': 'Removed'})

# # ─── Orders ─────────────────────────────

# @app.route('/api/orders', methods=['POST'])
# def place_order():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)
#     sid = get_session_id()
#     data = request.get_json()

#     cursor.execute('''
#         SELECT c.quantity, p.price, p.id as product_id
#         FROM cart c
#         JOIN products p ON c.product_id = p.id
#         WHERE c.session_id = %s
#     ''', (sid,))
    
#     items = cursor.fetchall()

#     if not items:
#         return jsonify({'error': 'Cart empty'}), 400

#     total = sum(i['price'] * i['quantity'] for i in items)

#     cursor.execute('''
#         INSERT INTO orders (session_id,total_amount,customer_name,customer_email,customer_address,status)
#         VALUES (%s,%s,%s,%s,%s,'confirmed')
#     ''', (sid, total, data.get('name'), data.get('email'), data.get('address')))

#     order_id = cursor.lastrowid

#     for i in items:
#         cursor.execute('''
#             INSERT INTO order_items (order_id,product_id,quantity,price)
#             VALUES (%s,%s,%s,%s)
#         ''', (order_id, i['product_id'], i['quantity'], i['price']))

#     cursor.execute('DELETE FROM cart WHERE session_id=%s', (sid,))

#     conn.commit()
#     conn.close()

#     return jsonify({'message': 'Order placed', 'order_id': order_id})

# # ─── Stats ─────────────────────────────

# @app.route('/api/stats')
# def stats():
#     conn = get_db()
#     cursor = conn.cursor(dictionary=True)

#     cursor.execute('SELECT COUNT(*) as total_products FROM products')
#     total_products = cursor.fetchone()['total_products']

#     cursor.execute('SELECT COUNT(*) as total_orders FROM orders')
#     total_orders = cursor.fetchone()['total_orders']

#     cursor.execute('SELECT SUM(total_amount) as revenue FROM orders')
#     revenue = cursor.fetchone()['revenue'] or 0

#     conn.close()

#     return jsonify({
#         'products': total_products,
#         'orders': total_orders,
#         'revenue': revenue
#     })

# # ─── Run ─────────────────────────────

# if __name__ == '__main__':
#     print("🚀 Server running at http://localhost:5000")
#     app.run(debug=True)
from flask import Flask, request, jsonify, send_from_directory, session
import mysql.connector
import uuid

app = Flask(__name__, static_folder='static', template_folder='templates')
app.secret_key = 'ecommerce-secret-key'

# ─── DATABASE ─────────────────────────────────────
def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="YOUR_PASSWORD",
        database="ecommerce"
    )

def get_session_id():
    if 'session_id' not in session:
        session['session_id'] = str(uuid.uuid4())
    return session['session_id']

# ─── FRONTEND ─────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory('templates', 'index.html')

@app.route('/static/<path:path>')
def static_files(path):
    return send_from_directory('static', path)

# ─── PRODUCTS API ─────────────────────────────────
@app.route('/api/products')
def get_products():
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    category = request.args.get('category', 'all')
    search = request.args.get('search', '')
    sort = request.args.get('sort', 'id')
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 12))
    offset = (page - 1) * limit

    query = """
    SELECT p.*, c.name AS category_name, c.slug AS category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
    """

    params = []

    if category != 'all':
        query += " AND c.slug=%s"
        params.append(category)

    if search:
        query += " AND (p.name LIKE %s OR p.description LIKE %s)"
        params.extend([f"%{search}%", f"%{search}%"])

    sort_map = {
        "price_asc": "p.price ASC",
        "price_desc": "p.price DESC",
        "rating": "p.rating DESC",
        "newest": "p.created_at DESC",
        "id": "p.id ASC"
    }

    query += f" ORDER BY {sort_map.get(sort)} LIMIT %s OFFSET %s"
    params.extend([limit, offset])

    cur.execute(query, params)
    products = cur.fetchall()

    cur.execute("SELECT COUNT(*) AS total FROM products")
    total = cur.fetchone()['total']

    conn.close()

    return jsonify({
        "products": products,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    })

# ─── SINGLE PRODUCT ───────────────────────────────
@app.route('/api/products/<int:id>')
def product(id):
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute("""
    SELECT p.*, c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id=c.id
    WHERE p.id=%s
    """, (id,))

    p = cur.fetchone()
    conn.close()

    return jsonify(p or {})

# ─── CATEGORIES ───────────────────────────────────
@app.route('/api/categories')
def categories():
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute("""
    SELECT c.*, COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category_id=c.id
    GROUP BY c.id
    """)

    data = cur.fetchall()
    conn.close()
    return jsonify(data)

# ─── CART ─────────────────────────────────────────
@app.route('/api/cart')
def get_cart():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    sid = get_session_id()

    cur.execute("""
    SELECT c.id, c.quantity, p.name, p.price, p.image_url
    FROM cart c
    JOIN products p ON c.product_id=p.id
    WHERE c.session_id=%s
    """, (sid,))

    items = cur.fetchall()
    conn.close()
    return jsonify(items)

@app.route('/api/cart', methods=['POST'])
def add_cart():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    sid = get_session_id()
    data = request.json

    pid = data['product_id']
    qty = data.get('quantity', 1)

    cur.execute("SELECT * FROM cart WHERE session_id=%s AND product_id=%s", (sid, pid))
    exist = cur.fetchone()

    if exist:
        cur.execute("UPDATE cart SET quantity=%s WHERE id=%s",
                    (exist['quantity'] + qty, exist['id']))
    else:
        cur.execute("INSERT INTO cart(session_id,product_id,quantity) VALUES(%s,%s,%s)",
                    (sid, pid, qty))

    conn.commit()
    conn.close()
    return jsonify({"msg": "added"})

@app.route('/api/cart/<int:id>', methods=['DELETE'])
def remove_cart(id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM cart WHERE id=%s", (id,))
    conn.commit()
    conn.close()
    return jsonify({"msg": "removed"})

# ─── ORDER ────────────────────────────────────────
@app.route('/api/orders', methods=['POST'])
def order():
    conn = get_db()
    cur = conn.cursor(dictionary=True)
    sid = get_session_id()
    data = request.json

    cur.execute("""
    SELECT c.quantity, p.price, p.id
    FROM cart c JOIN products p ON c.product_id=p.id
    WHERE c.session_id=%s
    """, (sid,))

    items = cur.fetchall()

    total = sum(i['price'] * i['quantity'] for i in items)

    cur.execute("""
    INSERT INTO orders(session_id,total_amount,customer_name,customer_email,customer_address,status)
    VALUES(%s,%s,%s,%s,%s,'confirmed')
    """, (sid, total, data['name'], data['email'], data['address']))

    order_id = cur.lastrowid

    for i in items:
        cur.execute("""
        INSERT INTO order_items(order_id,product_id,quantity,price)
        VALUES(%s,%s,%s,%s)
        """, (order_id, i['id'], i['quantity'], i['price']))

    cur.execute("DELETE FROM cart WHERE session_id=%s", (sid,))
    conn.commit()
    conn.close()

    return jsonify({"order_id": order_id, "total": total})

# ─── RUN ──────────────────────────────────────────
if __name__ == '__main__':
    print("🚀 Running at http://localhost:5000")
    app.run(debug=True)