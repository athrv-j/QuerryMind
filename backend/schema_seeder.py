"""
schema_seeder.py — Creates and populates the QueryMind demo SQLite database.
Run once: python schema_seeder.py
"""
import sqlite3
import random
import os
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "querymind.db")


def seed():
    print("[*] Seeding QueryMind demo database...")
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # ── Schema ────────────────────────────────────────────────────────────────
    cur.executescript("""
        DROP TABLE IF EXISTS transactions;
        DROP TABLE IF EXISTS order_items;
        DROP TABLE IF EXISTS orders;
        DROP TABLE IF EXISTS products;
        DROP TABLE IF EXISTS users;

        CREATE TABLE users (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            status TEXT NOT NULL,
            country TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE products (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            price REAL NOT NULL,
            stock INTEGER NOT NULL
        );

        CREATE TABLE orders (
            id INTEGER PRIMARY KEY,
            customer_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            total REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE order_items (
            id INTEGER PRIMARY KEY,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL
        );

        CREATE TABLE transactions (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL,
            order_id INTEGER NOT NULL,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
    """)
    print("  [+] Schema created")

    # ── Users (20,000 rows) ───────────────────────────────────────────────────
    statuses = ["active", "inactive", "banned", "pending"]
    countries = ["US", "UK", "IN", "DE", "FR", "CA", "AU", "JP", "BR", "MX"]
    first_names = ["Alice", "Bob", "Carol", "Dave", "Eva", "Frank", "Grace", "Hank", "Iris", "Jack"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Wilson", "Moore"]

    users = []
    base_date = datetime(2020, 1, 1)
    for i in range(1, 20001):
        name = f"{random.choice(first_names)} {random.choice(last_names)}"
        email = f"user{i}@example.com"
        status = random.choice(statuses)
        country = random.choice(countries)
        created_at = (base_date + timedelta(days=random.randint(0, 1500))).strftime("%Y-%m-%d")
        users.append((i, name, email, status, country, created_at))

    cur.executemany("INSERT INTO users VALUES (?,?,?,?,?,?)", users)
    print(f"  [+] {len(users):,} users inserted")

    # ── Products (2,000 rows) ─────────────────────────────────────────────────
    categories = ["Electronics", "Clothing", "Books", "Home", "Sports", "Toys", "Food", "Beauty"]
    product_names = ["Widget", "Gadget", "Device", "Tool", "Kit", "Set", "Pack", "Bundle"]

    products = []
    for i in range(1, 2001):
        name = f"{random.choice(product_names)} {random.choice(categories)} {i}"
        category = random.choice(categories)
        price = round(random.uniform(5.0, 999.99), 2)
        stock = random.randint(0, 500)
        products.append((i, name, category, price, stock))

    cur.executemany("INSERT INTO products VALUES (?,?,?,?,?)", products)
    print(f"  [+] {len(products):,} products inserted")

    # ── Orders (100,000 rows) ─────────────────────────────────────────────────
    order_statuses = ["pending", "processing", "shipped", "delivered", "cancelled"]
    orders = []
    for i in range(1, 100001):
        customer_id = random.randint(1, 20000)
        product_id = random.randint(1, 2000)
        total = round(random.uniform(10.0, 2000.0), 2)
        status = random.choice(order_statuses)
        created_at = (base_date + timedelta(days=random.randint(0, 1500))).strftime("%Y-%m-%d")
        orders.append((i, customer_id, product_id, total, status, created_at))

    cur.executemany("INSERT INTO orders VALUES (?,?,?,?,?,?)", orders)
    print(f"  [+] {len(orders):,} orders inserted")

    # ── Order Items (200,000 rows) ────────────────────────────────────────────
    items = []
    for i in range(1, 200001):
        order_id = random.randint(1, 100000)
        product_id = random.randint(1, 2000)
        quantity = random.randint(1, 10)
        price = round(random.uniform(5.0, 999.99), 2)
        items.append((i, order_id, product_id, quantity, price))

    cur.executemany("INSERT INTO order_items VALUES (?,?,?,?,?)", items)
    print(f"  [+] {len(items):,} order items inserted")

    # ── Transactions (300,000 rows) ───────────────────────────────────────────
    tx_types = ["purchase", "refund", "chargeback", "adjustment"]
    transactions = []
    for i in range(1, 300001):
        user_id = random.randint(1, 20000)
        order_id = random.randint(1, 100000)
        amount = round(random.uniform(1.0, 2000.0), 2)
        tx_type = random.choice(tx_types)
        created_at = (base_date + timedelta(days=random.randint(0, 1500))).strftime("%Y-%m-%d")
        transactions.append((i, user_id, order_id, amount, tx_type, created_at))

    cur.executemany("INSERT INTO transactions VALUES (?,?,?,?,?,?)", transactions)
    print(f"  [+] {len(transactions):,} transactions inserted")

    conn.commit()
    conn.close()

    size_mb = os.path.getsize(DB_PATH) / (1024 * 1024)
    print(f"\n[OK] Database ready at: {DB_PATH}")
    print(f"   Size: {size_mb:.1f} MB")
    print(f"   Total rows: ~{20000+2000+100000+200000+300000:,}")
    print("\n[READY] QueryMind AI is ready for demo!")


if __name__ == "__main__":
    seed()
