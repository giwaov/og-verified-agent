"""
Configuration for OpenGradient Verified Agent.
"""

import os
from dataclasses import dataclass
from typing import Optional

from dotenv import load_dotenv

load_dotenv()


@dataclass
class Config:
    """Agent configuration loaded from environment."""
    
    private_key: str
    coingecko_api_key: Optional[str] = None
    llm_model: str = "GPT_4_1_2025_04_14"
    
    # On-chain model CIDs from OpenGradient Model Hub
    VOLATILITY_MODEL_CID: str = "QmZdSfHWGJyzBiB2K98egzu3MypPcv4R1ASypUxwZ1MFUG"
    
    # x402 settlement mode
    SETTLEMENT_MODE: str = "SETTLE_BATCH"
    
    @classmethod
    def from_env(cls) -> "Config":
        """Load configuration from environment variables."""
        private_key = os.environ.get("OG_PRIVATE_KEY")
        
        if not private_key:
            raise ValueError(
                "OG_PRIVATE_KEY environment variable is required.\n"
                "Get test tokens from https://faucet.opengradient.ai/"
            )
        
        return cls(
            private_key=private_key,
            coingecko_api_key=os.environ.get("COINGECKO_API_KEY"),
            llm_model=os.environ.get("LLM_MODEL", "GPT_4_1_2025_04_14"),
        )


def get_config() -> Config:
    """Get the global configuration instance."""
    return Config.from_env()
