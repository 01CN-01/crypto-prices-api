# Crypto Prices API

A backend-focused REST API that retrieves cryptocurrency market data from the CoinMarketCap API, stores it in a local SQLite database, and provides endpoints to view and filter the stored data.

This project demonstrates external API integration, backend data caching, database storage, and API endpoint design using FastAPI.

---

## Overview

The Crypto Prices API fetches cryptocurrency prices from an external API and stores them locally.
To improve performance and reduce unnecessary external API calls, the system implements a caching mechanism that only refreshes the data if it is older than 60 seconds.

This allows the API to return fast responses from the database while still keeping the data reasonably up to date.

---

## Features

* Integration with the CoinMarketCap cryptocurrency API
* Secure API key management using environment variables
* Automatic caching system (refreshes data every 60 seconds)
* SQLite database for storing cryptocurrency data
* Backend filtering by symbol or price
* RESTful API endpoints built with FastAPI
* Backend-focused architecture with clear separation between routes, services, and database logic

---

## Tech Stack

* **Python**
* **FastAPI**
* **SQLite**
* **Requests**
* **Pydantic**
* **python-dotenv**

---

## Project Structure

```
crypto-prices-api/
│
├── app/
│   ├── main.py
│   ├── crypto.py
│   ├── database.py
│
├── .env
├── requirements.txt
└── README.md
```

---

## API Endpoints

### Get All Cryptocurrency Prices

```
POST /crypto/all-crypto
```

Returns all stored cryptocurrency data from the database.

The system automatically checks whether the cached data is still valid before returning results.

---

### Filter Cryptocurrency Data

```
POST /crypto/filter-crypto
```

Allows filtering of stored cryptocurrencies.

Example query parameters:

```
symbol=BTC
price=1000
```

Example response:

```
[
  {
    "symbol": "BTC",
    "price": 65000
  },
  {
    "symbol": "ETH",
    "price": 3500
  }
]
```

---

## Caching Strategy

To reduce external API calls and improve performance, the system implements a simple caching strategy.

Workflow:

1. The API checks the timestamp of the last update stored in the database.
2. If the data is less than 60 seconds old, the cached database values are returned.
3. If the data is older than 60 seconds, the API fetches fresh data from CoinMarketCap and updates the database.

This approach simulates how production systems handle API rate limits and performance optimization.

---

## Environment Variables

The API key is stored securely using environment variables.

`.env`

```
X-CMC_PRO_API_KEY=your_api_key_here
```

The `.env` file is excluded from version control using `.gitignore`.

---

## Running the Project

Install dependencies:

```
pip install -r requirements.txt
```

Start the FastAPI server:

```
uvicorn app.main:app --reload
```

Open the interactive API documentation:

```
http://127.0.0.1:8000/docs
```

---

## Purpose of This Project

This project is designed to demonstrate backend development concepts, including:

* Working with external APIs
* Designing backend services
* Implementing caching strategies
* Database interaction and data persistence
* Structuring backend applications

The focus of this project is **backend functionality and API design**, rather than frontend implementation.

---

## Future Improvements

Possible improvements include:

* Adding historical price tracking
* Pagination for large datasets
* Improved error handling
* API rate limit protection
* Unit tests for service and database layers
* Docker containerization

---

## License

This project is intended for educational and portfolio purposes.
