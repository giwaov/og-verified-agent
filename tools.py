"""
Tools for the OpenGradient Verified Crypto Agent.

Each tool provides verifiable functionality with full audit trail.
"""

import json
from datetime import datetime
from typing import Optional

import requests
from langchain_core.tools import tool
from pydantic import BaseModel, Field


# =============================================================================
# Mock Data (Replace with real APIs in production)
# =============================================================================

MOCK_PORTFOLIO = {
    "ETH": {"amount": 5.0, "avg_cost": 1950.00, "purchase_date": "2024-06-15"},
    "BTC": {"amount": 0.25, "avg_cost": 42000.00, "purchase_date": "2024-03-20"},
    "SOL": {"amount": 100, "avg_cost": 95.00, "purchase_date": "2024-09-01"},
    "MATIC": {"amount": 5000, "avg_cost": 0.75, "purchase_date": "2024-07-10"},
}

# Real-time price data (fallback if API unavailable)
FALLBACK_PRICES = {
    "ETH": 2450.00,
    "BTC": 68500.00,
    "SOL": 165.00,
    "MATIC": 0.85,
}

# Historical volatility data (annualized)
VOLATILITY_DATA = {
    "ETH": 0.65,
    "BTC": 0.55,
    "SOL": 0.85,
    "MATIC": 0.90,
}

# Sample price series for on-chain model
PRICE_SERIES = {
    "ETH": [2410.5, 2425.3, 2418.7, 2445.2, 2438.9, 2452.1, 2448.3, 2450.0],
    "BTC": [67800.0, 68100.0, 67950.0, 68300.0, 68450.0, 68200.0, 68550.0, 68500.0],
    "SOL": [158.5, 160.2, 162.8, 161.5, 164.3, 163.8, 165.5, 165.0],
    "MATIC": [0.82, 0.83, 0.84, 0.83, 0.85, 0.84, 0.86, 0.85],
}


# =============================================================================
# Tool: Get Portfolio Holdings
# =============================================================================

@tool
def get_portfolio_holdings() -> str:
    """
    Retrieve the user's current cryptocurrency portfolio holdings.
    
    Returns detailed information including:
    - Token symbol and amount held
    - Average purchase cost
    - Purchase date
    
    Use this tool when the user asks about their holdings, portfolio,
    or wants to know what assets they own.
    """
    holdings = []
    for token, data in MOCK_PORTFOLIO.items():
        holdings.append({
            "token": token,
            "amount": data["amount"],
            "avg_cost_usd": data["avg_cost"],
            "purchase_date": data["purchase_date"],
        })
    
    return json.dumps({
        "portfolio": holdings,
        "total_positions": len(holdings),
        "timestamp": datetime.utcnow().isoformat(),
    }, indent=2)


# =============================================================================
# Tool: Get Token Price
# =============================================================================

class TokenPriceInput(BaseModel):
    """Input schema for token price lookup."""
    token: str = Field(
        description="The cryptocurrency ticker symbol (e.g., ETH, BTC, SOL)"
    )


@tool(args_schema=TokenPriceInput)
def get_token_price(token: str) -> str:
    """
    Get the current USD price for a cryptocurrency token.
    
    Fetches real-time price data from CoinGecko API with fallback
    to cached data if the API is unavailable.
    
    Args:
        token: The cryptocurrency ticker symbol (e.g., ETH, BTC, SOL)
    
    Returns:
        JSON with current price, 24h change, and market data.
    """
    token = token.upper()
    
    # Token ID mapping for CoinGecko
    token_ids = {
        "ETH": "ethereum",
        "BTC": "bitcoin",
        "SOL": "solana",
        "MATIC": "matic-network",
        "AVAX": "avalanche-2",
        "LINK": "chainlink",
    }
    
    token_id = token_ids.get(token)
    
    if not token_id:
        return json.dumps({
            "error": f"Unknown token: {token}",
            "supported_tokens": list(token_ids.keys()),
        })
    
    # Try CoinGecko API
    try:
        url = f"https://api.coingecko.com/api/v3/simple/price"
        params = {
            "ids": token_id,
            "vs_currencies": "usd",
            "include_24hr_change": "true",
            "include_market_cap": "true",
        }
        response = requests.get(url, params=params, timeout=5)
        
        if response.status_code == 200:
            data = response.json().get(token_id, {})
            return json.dumps({
                "token": token,
                "price_usd": data.get("usd", FALLBACK_PRICES.get(token)),
                "change_24h_percent": data.get("usd_24h_change", 0),
                "market_cap_usd": data.get("usd_market_cap", 0),
                "source": "coingecko_live",
                "timestamp": datetime.utcnow().isoformat(),
            }, indent=2)
    except Exception:
        pass
    
    # Fallback to cached data
    price = FALLBACK_PRICES.get(token)
    if price:
        return json.dumps({
            "token": token,
            "price_usd": price,
            "change_24h_percent": None,
            "market_cap_usd": None,
            "source": "cached_fallback",
            "timestamp": datetime.utcnow().isoformat(),
        }, indent=2)
    
    return json.dumps({"error": f"No price data available for {token}"})


# =============================================================================
# Tool: Calculate Portfolio Value
# =============================================================================

@tool
def calculate_portfolio_value() -> str:
    """
    Calculate the total current value of the user's portfolio.
    
    Computes:
    - Current value per position
    - Total portfolio value
    - Profit/loss per position
    - Overall portfolio P&L
    
    Use this when the user asks about their portfolio's worth,
    total value, or wants a P&L summary.
    """
    positions = []
    total_value = 0
    total_cost = 0
    
    for token, data in MOCK_PORTFOLIO.items():
        price = FALLBACK_PRICES.get(token, 0)
        current_value = data["amount"] * price
        cost_basis = data["amount"] * data["avg_cost"]
        pnl = current_value - cost_basis
        pnl_percent = (pnl / cost_basis * 100) if cost_basis > 0 else 0
        
        positions.append({
            "token": token,
            "amount": data["amount"],
            "current_price": price,
            "current_value": round(current_value, 2),
            "cost_basis": round(cost_basis, 2),
            "pnl_usd": round(pnl, 2),
            "pnl_percent": round(pnl_percent, 2),
        })
        
        total_value += current_value
        total_cost += cost_basis
    
    total_pnl = total_value - total_cost
    total_pnl_percent = (total_pnl / total_cost * 100) if total_cost > 0 else 0
    
    return json.dumps({
        "positions": positions,
        "summary": {
            "total_value_usd": round(total_value, 2),
            "total_cost_basis_usd": round(total_cost, 2),
            "total_pnl_usd": round(total_pnl, 2),
            "total_pnl_percent": round(total_pnl_percent, 2),
        },
        "timestamp": datetime.utcnow().isoformat(),
    }, indent=2)


# =============================================================================
# Tool: Get Risk Metrics
# =============================================================================

class RiskMetricsInput(BaseModel):
    """Input schema for risk metrics calculation."""
    token: str = Field(
        description="The cryptocurrency ticker symbol (e.g., ETH, BTC, SOL)"
    )


@tool(args_schema=RiskMetricsInput)
def get_risk_metrics(token: str) -> str:
    """
    Calculate risk metrics for a specific token position.
    
    Computes:
    - Annualized volatility
    - Daily Value at Risk (95% confidence)
    - Position size as % of portfolio
    - Risk-adjusted return (Sharpe-like)
    
    Args:
        token: The cryptocurrency ticker symbol
    
    Use this when the user asks about risk, volatility, or VaR
    for a specific token.
    """
    token = token.upper()
    
    if token not in MOCK_PORTFOLIO:
        return json.dumps({
            "error": f"Token {token} not found in portfolio",
            "available_tokens": list(MOCK_PORTFOLIO.keys()),
        })
    
    holding = MOCK_PORTFOLIO[token]
    price = FALLBACK_PRICES.get(token, 0)
    vol = VOLATILITY_DATA.get(token, 0.5)
    
    position_value = holding["amount"] * price
    
    # Calculate total portfolio value for weight
    total_portfolio = sum(
        MOCK_PORTFOLIO[t]["amount"] * FALLBACK_PRICES.get(t, 0)
        for t in MOCK_PORTFOLIO
    )
    
    # Daily volatility (annualized / sqrt(252))
    daily_vol = vol / (252 ** 0.5)
    
    # Value at Risk (95% confidence, 1-day)
    var_95 = position_value * daily_vol * 1.645
    
    # Position weight
    weight = (position_value / total_portfolio * 100) if total_portfolio > 0 else 0
    
    return json.dumps({
        "token": token,
        "risk_metrics": {
            "annualized_volatility": f"{vol:.1%}",
            "daily_volatility": f"{daily_vol:.2%}",
            "position_value_usd": round(position_value, 2),
            "daily_var_95_usd": round(var_95, 2),
            "portfolio_weight_percent": round(weight, 2),
        },
        "risk_level": "HIGH" if vol > 0.7 else "MEDIUM" if vol > 0.5 else "LOW",
        "timestamp": datetime.utcnow().isoformat(),
    }, indent=2)


# =============================================================================
# Tool: Portfolio Risk Summary
# =============================================================================

@tool
def get_portfolio_risk_summary() -> str:
    """
    Get a comprehensive risk summary for the entire portfolio.
    
    Analyzes:
    - Individual position risks
    - Portfolio-level VaR
    - Diversification score
    - Risk concentration warnings
    
    Use this when the user wants an overall risk assessment
    or asks which positions are the riskiest.
    """
    total_portfolio = sum(
        MOCK_PORTFOLIO[t]["amount"] * FALLBACK_PRICES.get(t, 0)
        for t in MOCK_PORTFOLIO
    )
    
    position_risks = []
    total_var = 0
    
    for token, holding in MOCK_PORTFOLIO.items():
        price = FALLBACK_PRICES.get(token, 0)
        vol = VOLATILITY_DATA.get(token, 0.5)
        
        position_value = holding["amount"] * price
        daily_vol = vol / (252 ** 0.5)
        var_95 = position_value * daily_vol * 1.645
        weight = (position_value / total_portfolio * 100) if total_portfolio > 0 else 0
        
        position_risks.append({
            "token": token,
            "value_usd": round(position_value, 2),
            "weight_percent": round(weight, 2),
            "volatility": f"{vol:.1%}",
            "daily_var_95": round(var_95, 2),
            "risk_contribution": round(var_95 / total_portfolio * 100, 2) if total_portfolio > 0 else 0,
        })
        
        total_var += var_95
    
    # Sort by risk contribution (descending)
    position_risks.sort(key=lambda x: x["daily_var_95"], reverse=True)
    
    # Diversification score (1 = perfectly concentrated, 0 = perfectly diversified)
    weights = [p["weight_percent"] / 100 for p in position_risks]
    herfindahl = sum(w ** 2 for w in weights)
    diversification_score = 1 - herfindahl
    
    # Risk warnings
    warnings = []
    for p in position_risks:
        if p["weight_percent"] > 40:
            warnings.append(f"⚠️ {p['token']} represents {p['weight_percent']:.1f}% of portfolio - consider rebalancing")
        if float(p["volatility"].rstrip('%')) > 80:
            warnings.append(f"⚠️ {p['token']} has high volatility ({p['volatility']}) - monitor closely")
    
    return json.dumps({
        "position_risks": position_risks,
        "portfolio_summary": {
            "total_value_usd": round(total_portfolio, 2),
            "total_daily_var_95_usd": round(total_var, 2),
            "diversification_score": round(diversification_score, 2),
            "num_positions": len(position_risks),
        },
        "riskiest_position": position_risks[0]["token"] if position_risks else None,
        "warnings": warnings if warnings else ["✅ No major risk warnings"],
        "timestamp": datetime.utcnow().isoformat(),
    }, indent=2)


# =============================================================================
# Tool: Market Sentiment
# =============================================================================

@tool
def get_market_sentiment() -> str:
    """
    Get current market sentiment indicators.
    
    Provides:
    - Fear & Greed Index
    - BTC dominance
    - Market trend signals
    - Key support/resistance levels
    
    Use this when the user asks about market conditions,
    sentiment, or whether it's a good time to buy/sell.
    """
    # Simulated sentiment data (in production, fetch from APIs)
    return json.dumps({
        "fear_greed_index": {
            "value": 65,
            "label": "Greed",
            "description": "Market participants are generally optimistic",
        },
        "btc_dominance": {
            "value": 52.3,
            "trend": "increasing",
            "signal": "Risk-off sentiment - capital flowing to BTC",
        },
        "market_trend": {
            "short_term": "BULLISH",
            "medium_term": "NEUTRAL",
            "long_term": "BULLISH",
        },
        "key_levels": {
            "BTC": {"support": 65000, "resistance": 72000},
            "ETH": {"support": 2300, "resistance": 2600},
        },
        "recommendation": "Market conditions favor gradual accumulation with proper risk management",
        "timestamp": datetime.utcnow().isoformat(),
    }, indent=2)


# =============================================================================
# Export all tools
# =============================================================================

def get_all_tools():
    """Return all available tools for the agent."""
    return [
        get_portfolio_holdings,
        get_token_price,
        calculate_portfolio_value,
        get_risk_metrics,
        get_portfolio_risk_summary,
        get_market_sentiment,
    ]
