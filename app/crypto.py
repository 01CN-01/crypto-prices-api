from fastapi import APIRouter
import requests
from dotenv import load_dotenv
import os
# from models import Crypto
import datetime
from database import create_table, fetch_last_updated, get_connection, sync_data
router = APIRouter(prefix = "/crypto")

create_table()

load_dotenv()

url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest"
COINMARKETCAP_API_KEY = os.getenv("X-CMC_PRO_API_KEY")

headers = {
    "API_KEY": COINMARKETCAP_API_KEY
}

def update_crypto_prices():
    last_updated = fetch_last_updated()
    
    timestamp = datetime.fromisoformat(last_updated) # Converts from string to datetime
    current_time = datetime.utcnow() # Current time
    
    difference = current_time - timestamp
    
    seconds = difference.total_seconds() # converts to seconds
    
    if seconds < 60:
        return {"message": "Crypto prices are up to date."}
    else:
        response = requests.get(url, headers=headers)
        data = response.json()

        current_time = datetime.utcnow() # Current Time
        
        conn = get_connection()
        cursor = conn.cursor()
        
        for crypto in data:
            symbol = crypto["symbol"]
            price = crypto["price"]
            sync_data(cursor, symbol, price, current_time)
            
        conn.commit()
        conn.close()
            
            