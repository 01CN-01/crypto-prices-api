import sqlite3
import datetime

def get_connection():
    database = "data/crypto.db"
    conn = sqlite3.connect(database)
    return conn

def create_table():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS crypto(
            symbol TEXT PRIMARY KEY,
            price REAL,
            fetched_at TEXT
        )
        """)
    conn.commit()
    conn.close()

def fetch_last_updated():
    conn = get_connection()
    cursor = conn.cursor()
    
    symbol = "BTC"
    
    cursor.execute(
        """
        SELECT fetched_at FROM crypto
        WHERE symbol = ?
        """,(
            symbol,
        )
    )
    
    fetch_all_data = cursor.fetchone()
    
    if fetch_all_data == None:
        return None
    
    time_data = fetch_all_data[0]
    
    return time_data
    
def sync_data(cursor, symbol, price, current_time):
    cursor.execute(
        """
        UPDATE crypto
        SET price = ?, fetched_at = ?
        WHERE symbol = ?
        """,(
            price,
            current_time,
            symbol
        ))

def show_all_data():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        """
        SELECT * FROM crypto
        """)

    data = cursor.fetchall()
    conn.close()
    
    return data
    
def filter_data(symbol: str = None,
                price: float = None):
    conn = get_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM crypto WHERE 1=1"
    params = []
    
    if symbol:
        query += " AND symbol = ?"
        params.append(symbol)
    
    if price:
        query += " AND price = ?"
        params.append(price)
    
    cursor.execute(query, params)
    
    rows = cursor.fetchall()
    conn.close()
    
    return rows
    
    
    