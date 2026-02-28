#!/usr/bin/env python3
"""
OpenGradient Verified Crypto Agent - Main Entry Point

A verifiable AI agent for cryptocurrency portfolio analysis.
Every AI decision is cryptographically attested and settled on-chain.

Usage:
    python main.py                    # Interactive mode
    python main.py "your question"    # Single query mode
    python main.py --demo             # Run demo queries
"""

import sys
from typing import Optional

from rich.console import Console
from rich.panel import Panel
from rich.markdown import Markdown

from agent import create_agent

console = Console()


BANNER = """
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║     ██████╗  ██████╗     ██╗   ██╗███████╗██████╗ ██╗███████╗██╗███████╗  ║
║    ██╔═══██╗██╔════╝     ██║   ██║██╔════╝██╔══██╗██║██╔════╝██║██╔════╝  ║
║    ██║   ██║██║  ███╗    ██║   ██║█████╗  ██████╔╝██║█████╗  ██║█████╗    ║
║    ██║   ██║██║   ██║    ╚██╗ ██╔╝██╔══╝  ██╔══██╗██║██╔══╝  ██║██╔══╝    ║
║    ╚██████╔╝╚██████╔╝     ╚████╔╝ ███████╗██║  ██║██║██║     ██║███████╗  ║
║     ╚═════╝  ╚═════╝       ╚═══╝  ╚══════╝╚═╝  ╚═╝╚═╝╚═╝     ╚═╝╚══════╝  ║
║                                                                           ║
║              🔐 TEE-Verified Crypto Portfolio Advisor 🔐                  ║
║                                                                           ║
║     Every AI decision is cryptographically attested and settled           ║
║     on-chain via OpenGradient's x402 payment protocol.                    ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
"""

DEMO_QUERIES = [
    "What's in my portfolio and how much is it worth?",
    "What's the current price of ETH and BTC?",
    "Which of my holdings has the highest risk?",
    "Give me a complete risk analysis of my portfolio",
    "What's the current market sentiment?",
]


def print_banner():
    """Display the application banner."""
    console.print(BANNER, style="bold cyan")


def print_help():
    """Print usage instructions."""
    help_text = """
## Commands

- Type your question to get AI-powered portfolio analysis
- `demo` - Run demonstration queries
- `audit` - View audit trail and verification info
- `help` - Show this help message
- `quit` or `exit` - Exit the application

## Example Questions

- "What's my portfolio worth?"
- "Analyze the risk of my ETH position"
- "Which token should I be most worried about?"
- "What's the current market sentiment?"
- "Should I rebalance my portfolio?"

## Verification

All AI responses are executed inside a Trusted Execution Environment (TEE)
and settled on-chain. This provides cryptographic proof of:
- Which model was used
- What inputs it received
- What outputs it produced

No one - not even OpenGradient - can tamper with the results.
"""
    console.print(Markdown(help_text))


def run_demo(agent):
    """Run demonstration queries."""
    console.print("\n[bold yellow]🎯 Running Demo Queries[/bold yellow]\n")
    
    for i, query in enumerate(DEMO_QUERIES, 1):
        console.print(f"\n[bold]Demo {i}/{len(DEMO_QUERIES)}[/bold]")
        console.print("─" * 50)
        
        try:
            agent.chat(query)
        except Exception as e:
            console.print(f"[red]Error: {e}[/red]")
        
        if i < len(DEMO_QUERIES):
            console.print("\n[dim]Press Enter to continue...[/dim]")
            input()


def run_interactive(agent):
    """Run interactive chat mode."""
    print_help()
    
    while True:
        try:
            console.print("\n[bold cyan]You:[/bold cyan] ", end="")
            user_input = input().strip()
            
            if not user_input:
                continue
            
            # Handle commands
            if user_input.lower() in ("quit", "exit", "q"):
                console.print("\n[yellow]Goodbye! 👋[/yellow]\n")
                break
            
            if user_input.lower() == "help":
                print_help()
                continue
            
            if user_input.lower() == "demo":
                run_demo(agent)
                continue
            
            if user_input.lower() == "audit":
                audit = agent.get_audit_trail()
                console.print(Panel(
                    "\n".join(f"[cyan]{k}:[/cyan] {v}" for k, v in audit.items()),
                    title="[bold]Audit Trail & Verification[/bold]",
                    border_style="blue",
                ))
                continue
            
            # Process user query
            agent.chat(user_input)
            
        except KeyboardInterrupt:
            console.print("\n\n[yellow]Interrupted. Type 'quit' to exit.[/yellow]")
        except Exception as e:
            console.print(f"\n[red]Error: {e}[/red]")
            console.print("[dim]Try again or type 'quit' to exit.[/dim]")


def run_single_query(agent, query: str):
    """Run a single query and exit."""
    try:
        result = agent.chat(query)
        return result
    except Exception as e:
        console.print(f"[red]Error: {e}[/red]")
        sys.exit(1)


def main():
    """Main entry point."""
    print_banner()
    
    # Check for command line arguments
    if len(sys.argv) > 1:
        arg = sys.argv[1]
        
        if arg in ("--help", "-h"):
            print_help()
            return
        
        if arg == "--demo":
            agent = create_agent()
            run_demo(agent)
            return
        
        # Treat as single query
        query = " ".join(sys.argv[1:])
        agent = create_agent()
        run_single_query(agent, query)
        return
    
    # Interactive mode
    try:
        agent = create_agent()
        run_interactive(agent)
    except ValueError as e:
        console.print(f"\n[red]Configuration Error:[/red] {e}")
        console.print("\n[yellow]Setup Instructions:[/yellow]")
        console.print("1. Copy .env.example to .env")
        console.print("2. Add your OG_PRIVATE_KEY")
        console.print("3. Get test tokens from https://faucet.opengradient.ai/")
        sys.exit(1)


if __name__ == "__main__":
    main()
