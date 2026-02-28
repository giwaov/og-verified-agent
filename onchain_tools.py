"""
On-Chain Model Tools using OpenGradient AlphaSense.

These tools run ONNX models directly on the OpenGradient blockchain,
providing cryptographically verified inference results with on-chain
transaction receipts.
"""

import json
from enum import Enum
from typing import Dict, Any

import opengradient as og
from opengradient.alphasense import create_run_model_tool, ToolType
from pydantic import BaseModel, Field


# =============================================================================
# Model CIDs from OpenGradient Model Hub
# =============================================================================

# Volatility prediction model - calculates standard deviation of returns
VOLATILITY_MODEL_CID = "QmZdSfHWGJyzBiB2K98egzu3MypPcv4R1ASypUxwZ1MFUG"

# Price series for different tokens (simulated - replace with live data)
TOKEN_PRICES = {
    "ethereum": [2410.5, 2425.3, 2418.7, 2445.2, 2438.9, 2452.1, 2448.3, 2450.0],
    "bitcoin": [67800.0, 68100.0, 67950.0, 68300.0, 68450.0, 68200.0, 68550.0, 68500.0],
    "solana": [158.5, 160.2, 162.8, 161.5, 164.3, 163.8, 165.5, 165.0],
}


# =============================================================================
# Input Schemas
# =============================================================================

class CryptoToken(str, Enum):
    """Supported cryptocurrency tokens."""
    ETHEREUM = "ethereum"
    BITCOIN = "bitcoin"
    SOLANA = "solana"


class OnChainVolatilityInput(BaseModel):
    """Input schema for on-chain volatility model."""
    token: CryptoToken = Field(
        default=CryptoToken.ETHEREUM,
        description="The cryptocurrency to analyze (ethereum, bitcoin, or solana)",
    )


# =============================================================================
# Model Input/Output Handlers
# =============================================================================

def provide_volatility_input(**llm_input) -> Dict[str, Any]:
    """
    Convert the agent's tool call into model input tensors.
    
    The volatility model expects a price_series tensor.
    """
    token = llm_input.get("token", CryptoToken.ETHEREUM)
    
    # Handle both string and enum inputs
    if isinstance(token, CryptoToken):
        token = token.value
    
    prices = TOKEN_PRICES.get(token, TOKEN_PRICES["ethereum"])
    
    return {"price_series": prices}


def format_volatility_output(inference_result: og.InferenceResult) -> str:
    """
    Format the on-chain model's output into a readable string.
    
    Includes the transaction hash for verification.
    """
    try:
        std = float(inference_result.model_output["std"].item())
        
        # Determine risk level
        if std > 0.05:
            risk_level = "HIGH"
            risk_emoji = "🔴"
        elif std > 0.02:
            risk_level = "MEDIUM"
            risk_emoji = "🟡"
        else:
            risk_level = "LOW"
            risk_emoji = "🟢"
        
        return json.dumps({
            "volatility_std": f"{std:.4f}",
            "annualized_volatility": f"{std * (252 ** 0.5):.2%}",
            "risk_level": f"{risk_emoji} {risk_level}",
            "on_chain_verification": {
                "transaction_hash": inference_result.transaction_hash,
                "note": "This result was computed on-chain and can be verified using the transaction hash",
            },
        }, indent=2)
    except Exception as e:
        return json.dumps({"error": str(e)})


# =============================================================================
# Create On-Chain Tools
# =============================================================================

def create_onchain_volatility_tool(client: og.Client):
    """
    Create a LangChain tool that runs volatility analysis on-chain.
    
    This tool:
    1. Takes a token name from the agent
    2. Fetches price data
    3. Runs the ONNX model on the OpenGradient blockchain
    4. Returns verified results with transaction hash
    
    Args:
        client: Initialized OpenGradient client
        
    Returns:
        LangChain tool for on-chain volatility analysis
    """
    return create_run_model_tool(
        tool_type=ToolType.LANGCHAIN,
        model_cid=VOLATILITY_MODEL_CID,
        tool_name="onchain_volatility_analysis",
        tool_description=(
            "Runs an ONNX volatility model DIRECTLY ON THE BLOCKCHAIN to calculate "
            "the return volatility (standard deviation) for a cryptocurrency. "
            "This provides cryptographically verified results with an on-chain "
            "transaction hash that can be independently verified. "
            "Use this for the most trustworthy volatility analysis."
        ),
        model_input_provider=provide_volatility_input,
        model_output_formatter=format_volatility_output,
        inference=client.alpha,
        tool_input_schema=OnChainVolatilityInput,
        inference_mode=og.InferenceMode.VANILLA,
    )


def get_onchain_tools(client: og.Client):
    """
    Get all on-chain model tools.
    
    Args:
        client: Initialized OpenGradient client
        
    Returns:
        List of LangChain tools backed by on-chain models
    """
    return [
        create_onchain_volatility_tool(client),
    ]
