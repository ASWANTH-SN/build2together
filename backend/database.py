import sqlite3


def create_db():
    # connect (this also creates the file automatically)
    conn = sqlite3.connect("livelihood.db")
    cursor = conn.cursor()

    print("Database connected...")

    # ---------------- WORKERS TABLE ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS workers(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        skill TEXT,
        location TEXT,
        phone TEXT UNIQUE
    )
    """)

    print("Workers table ready...")

    # ---------------- INCOME TABLE ----------------
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS income(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        worker_phone TEXT,
        amount INTEGER,
        date TEXT
    )
    """)

    print("Income table ready...")

    conn.commit()
    conn.close()

    print("Database setup completed!")


# run this file directly
if __name__ == "__main__":
    create_db()
