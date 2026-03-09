from pydantic import BaseModel
from fastapi import APIRouter
import requests
from dotenv import load_dotenv
import os
from datetime import datetime, timezone
from .database import create_table, fetch_last_updated, get_connection, sync_data, filter_data, show_all_data

router = APIRouter(prefix = "/crypto")

create_table()

load_dotenv()

url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest"
API_KEY = os.getenv("X-CMC_PRO_API_KEY")

headers = {
    "X-CMC_PRO_API_KEY": API_KEY
}

class Crypto(BaseModel):
    symbol: str
    price: float
    
@router.get("/all-crypto")
def show_all():
    update_crypto_prices()
    return show_all_data()
    
@router.post("/filter-crypto")
def filter_search(symbol: str = None,
                  price: float = None,):
    update_crypto_prices()
    return filter_data(symbol, price)
           

def update_crypto_prices():
    last_updated = fetch_last_updated()
    
    timestamp = datetime.fromisoformat(last_updated) # Converts from string to datetime
    current_time = datetime.now(timezone.utc)# Current time
    
    if timestamp is None:
        response = requests.get(url, headers=headers)
        data = response.json()
        
        conn = get_connection()
        cursor = conn.cursor()
        
        
        for crypto in data["data"]:
            
            symbol = crypto["symbol"]
            price = crypto["quote"]["USD"]["price"]
            sync_data(cursor, symbol, price, current_time)
                
        conn.commit()
        conn.close()        
        
    else:
        difference = current_time - timestamp
    
        seconds = difference.total_seconds() # converts to seconds
        
        if seconds < 60:
            return {"message": "Crypto prices are up to date."}
        else:
            response = requests.get(url, headers=headers)
            data = response.json()
            
            conn = get_connection()
            cursor = conn.cursor()
            
            for crypto in data["data"]:
                symbol = crypto["symbol"]
                price = crypto["quote"]["USD"]["price"]
                sync_data(cursor, symbol, price, current_time)
                
            conn.commit()
            conn.close()
            
            