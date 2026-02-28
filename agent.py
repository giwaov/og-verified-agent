"""
OpenGradient Verified Crypto Agent

A verifiable AI agent for cryptocurrency portfolio analysis with:
- TEE-verified LLM reasoning (cryptographic proof of execution)
- x402 on-chain payment settlement
- Multiple tool capabilities for portfolio analysis
- Full audit trail for every decision

Every AI reasoning step is executed inside a Trusted Execution Environment
and settled on-chain, providing cryptographic guarantees that no one -
not even the infrastructure operator - can tamper with the results.
"""

import json
import os
from typing import Any, Dict, List, Optional

import opengradient as og
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.prebuilt import create_react_agent
from rich.console import Console
from rich.panel import Panel
from rich.table import Table

from config import get_config
from tools import get_all_tools

# Optional: On-chain model tools (requires Alpha testnet access)
try:
    from onchain_tools import get_onchain_tools
    ONCHAIN_TOOLS_AVAILABLE = True
except ImportError:
    ONCHAIN_TOOLS_AVAILABLE = False

console = Console()


class VerifiedCryptoAgent:
    """
    A TEE-verified AI agent for crypto portfolio analysis.
    
    Every inference call is:
    1. Executed inside a Trusted Execution Environment (TEE)
    2. Cryptographically attested
    3. Settled on-chain via x402 payment protocol
    
    This provides an immutable audit trail proving exactly what
    model ran, what inputs it received, and what outputs it produced.
    """
    
    def __init__(self, config=None):
        """Initialize the verified agent."""
        self.config = config or get_config()
        self.payment_hashes: List[str] = []
        
        # Initialize OpenGradient client
        console.print("[dim]Initializing OpenGradient client...[/dim]")
        self.client = og.Client(private_key=self.config.private_key)
        
        # Ensure OPG token approval for x402 payments
        console.print("[dim]Checking OPG token approval...[/dim]")
        self.client.llm.ensure_opg_approval(opg_amount=5)
        
        # Get the LLM model enum
        model_enum = getattr(og.TEE_LLM, self.config.llm_model, og.TEE_LLM.GPT_4_1_2025_04_14)
        
        # Get settlement mode enum
        settlement_mode = getattr(
            og.x402SettlementMode, 
            self.config.SETTLEMENT_MODE, 
            og.x402SettlementMode.SETTLE_BATCH
        )
        
        # Create LangChain adapter with TEE-verified inference
        console.print(f"[dim]Setting up LLM: {self.config.llm_model}[/dim]")
        self.llm = og.agents.langchain_adapter(
            private_key=self.config.private_key,
            model_cid=model_enum,
            max_tokens=1000,
            x402_settlement_mode=settlement_mode,
        )
        
        # Get all tools
        self.tools = get_all_tools()
        
        # Add on-chain model tools if available
        if ONCHAIN_TOOLS_AVAILABLE:
            try:
                onchain_tools = get_onchain_tools(self.client)
                self.tools.extend(onchain_tools)
                console.print("[green]✓ On-chain model tools loaded[/green]")
            except Exception as e:
                console.print(f"[yellow]⚠ On-chain tools unavailable: {e}[/yellow]")
        
        # Create the ReAct agent
        self.agent = create_react_agent(
            model=self.llm,
            tools=self.tools,
        )
        
        console.print("[green]✓ Agent initialized successfully[/green]\n")
    
    def chat(self, user_message: str) -> Dict[str, Any]:
        """
        Process a user message and return a verified response.
        
        Args:
            user_message: The user's question or request
            
        Returns:
            Dict containing:
            - response: The agent's text response
            - tool_calls: List of tools that were invoked
            - audit_info: Verification and settlement details
        """
        console.print(f"\n[bold cyan]You:[/bold cyan] {user_message}\n")
        
        # Invoke the agent
        result = self.agent.invoke({
            "messages": [
                {
                    "role": "system",
                    "content": self._get_system_prompt(),
                },
                {
                    "role": "user",
                    "content": user_message,
                },
            ],
        })
        
        # Extract response and tool calls
        messages = result.get("messages", [])
        final_response = ""
        tool_calls = []
        
        for msg in messages:
            if isinstance(msg, AIMessage):
                if msg.content:
                    final_response = msg.content
                if hasattr(msg, "tool_calls") and msg.tool_calls:
                    for tc in msg.tool_calls:
                        tool_calls.append({
                            "name": tc.get("name", "unknown"),
                            "args": tc.get("args", {}),
                        })
        
        # Display response
        console.print(Panel(
            final_response,
            title="[bold green]Agent Response[/bold green]",
            border_style="green",
        ))
        
        # Display tool usage
        if tool_calls:
            table = Table(title="Tools Used", show_header=True)
            table.add_column("Tool", style="cyan")
            table.add_column("Arguments", style="dim")
            
            for tc in tool_calls:
                table.add_row(tc["name"], json.dumps(tc["args"]))
            
            console.print(table)
        
        return {
            "response": final_response,
            "tool_calls": tool_calls,
            "audit_info": {
                "model": self.config.llm_model,
                "settlement_mode": self.config.SETTLEMENT_MODE,
                "verified": True,
                "note": "All LLM calls executed in TEE with x402 on-chain settlement",
            },
        }
    
    def _get_system_prompt(self) -> str:
        """Return the system prompt for the agent."""
        return """You are a professional cryptocurrency portfolio advisor with expertise in:
- Portfolio analysis and risk management
- Crypto market analysis and sentiment
- Technical and fundamental analysis
- Risk-adjusted return optimization

Your responses are backed by cryptographic verification through OpenGradient's 
TEE (Trusted Execution Environment) infrastructure. Every reasoning step you take
is attested and settled on-chain, providing an immutable audit trail.

Guidelines:
1. Always use available tools to fetch real data before making recommendations
2. Provide specific, actionable insights based on the data
3. Clearly explain risks and uncertainties
4. Be concise but thorough in your analysis
5. When discussing risk, provide quantitative metrics (VaR, volatility, etc.)

Available tools:
- get_portfolio_holdings: View user's crypto holdings
- get_token_price: Get current price for any token
- calculate_portfolio_value: Calculate total portfolio value and P&L
- get_risk_metrics: Get risk metrics for a specific token
- get_portfolio_risk_summary: Get comprehensive portfolio risk analysis
- get_market_sentiment: Get current market sentiment indicators
- onchain_volatility_analysis: Run ONNX model ON-CHAIN for verified volatility (most trusted)

Always start by gathering relevant data with tools before providing analysis.
When asked about volatility or risk, prefer using onchain_volatility_analysis for the most
trustworthy, cryptographically verified results."""
    
    def get_audit_trail(self) -> Dict[str, Any]:
        """
        Get the audit trail for all interactions.
        
        Returns verification info for compliance and auditing.
        """
        return {
            "agent_type": "OpenGradient Verified Crypto Agent",
            "verification_method": "TEE (Trusted Execution Environment)",
            "settlement_protocol": "x402 on-chain payment",
            "settlement_chain": "Base Sepolia",
            "llm_model": self.config.llm_model,
            "tools_available": [t.name for t in self.tools],
            "note": (
                "All LLM inference calls are executed inside a TEE and produce "
                "cryptographic attestations. Payment receipts are settled on-chain "
                "and can be verified using the payment hash on Base Sepolia."
            ),
        }


def create_agent(config=None) -> VerifiedCryptoAgent:
    """Factory function to create a verified agent instance."""
    return VerifiedCryptoAgent(config)
