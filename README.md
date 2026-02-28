<p align="center">
  <img src="https://raw.githubusercontent.com/OpenGradient/public_images/refs/heads/main/og_logo.png" alt="OpenGradient Logo" width="200"/>
</p>

<h1 align="center">OG Verified Crypto Agent</h1>

<p align="center">
  <strong>A TEE-verified AI agent for cryptocurrency portfolio analysis</strong>
</p>

<p align="center">
  <a href="https://opengradient.ai"><img src="https://img.shields.io/badge/Powered%20by-OpenGradient-blue" alt="Powered by OpenGradient"></a>
  <a href="https://docs.opengradient.ai"><img src="https://img.shields.io/badge/Docs-OpenGradient-orange" alt="Documentation"></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License"></a>
</p>

---

## 🔐 What Makes This Different?

Traditional AI agents are black boxes. You send a prompt, get a response, and have **no way to prove** what actually happened inside. This is a problem for:

- **Financial decisions** where accountability matters
- **Compliance** where you need audit trails
- **Trust** where verification beats promises

**OG Verified Crypto Agent** solves this by running every AI decision through OpenGradient's **Trusted Execution Environment (TEE)** and settling payments **on-chain** via the **x402 protocol**.

### 🛡️ Verification Guarantees

| Feature | What It Means |
|---------|---------------|
| **TEE Execution** | Every LLM call runs inside a hardware-isolated secure enclave |
| **Cryptographic Attestation** | Proof that specific model processed your exact input |
| **x402 Settlement** | Payment receipts recorded on Base Sepolia blockchain |
| **Immutable Audit Trail** | Anyone can verify what happened, no trust required |

---

## ✨ Features

- **🤖 Multi-Tool AI Agent** - Portfolio analysis, price lookups, risk calculations
- **📊 On-Chain Model Inference** - Run ONNX models directly on the blockchain
- **🔒 Verified Reasoning** - Every AI decision is cryptographically attested
- **💳 x402 Payments** - Transparent, on-chain settlement for all inference
- **🎯 Interactive CLI** - Beautiful terminal interface with Rich formatting

### Available Tools

| Tool | Description |
|------|-------------|
| `get_portfolio_holdings` | View your crypto portfolio holdings |
| `get_token_price` | Get live prices from CoinGecko |
| `calculate_portfolio_value` | Calculate total value and P&L |
| `get_risk_metrics` | Risk analysis for specific tokens |
| `get_portfolio_risk_summary` | Full portfolio risk assessment |
| `get_market_sentiment` | Market sentiment indicators |
| `onchain_volatility_analysis` | **On-chain ONNX model** for verified volatility |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- OpenGradient wallet with OPG tokens

### Installation

```bash
# Clone the repository
git clone https://github.com/giwaov/og-verified-agent.git
cd og-verified-agent

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Configuration

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Add your OpenGradient private key to `.env`:
```
OG_PRIVATE_KEY=0x...your_private_key_here...
```

3. Get test tokens from the [OpenGradient Faucet](https://faucet.opengradient.ai/)

### Run the Agent

```bash
# Interactive mode
python main.py

# Single query
python main.py "What's my portfolio worth?"

# Demo mode
python main.py --demo
```

### 🌐 Run the Web UI (Optional)

The project includes a modern Next.js frontend with chat interface, portfolio dashboard, and audit trail visualization.

```bash
# Terminal 1: Start the API server
python api.py

# Terminal 2: Start the frontend
cd frontend
npm install
npm run dev
```

Visit **http://localhost:3000** to access the web UI.

**Frontend Features:**
- 💬 **Chat Interface** - Interact with the agent through a clean chat UI
- 📊 **Portfolio Dashboard** - Visualize holdings, allocation, and metrics
- 🔒 **TEE Verification Badges** - Click to see cryptographic proof details
- 📜 **Audit Trail** - Filter and explore all verified operations

---

## 💡 Example Usage

### Interactive Session

```
╔═══════════════════════════════════════════════════════════════════════════╗
║              🔐 TEE-Verified Crypto Portfolio Advisor 🔐                  ║
╚═══════════════════════════════════════════════════════════════════════════╝

You: What's in my portfolio and which position is the riskiest?

┌──────────────────────────────────────────────────────────────────────────┐
│ Agent Response                                                            │
├──────────────────────────────────────────────────────────────────────────┤
│ Based on my analysis of your portfolio:                                   │
│                                                                           │
│ **Holdings:**                                                             │
│ - ETH: 5.0 units ($12,250 value)                                         │
│ - BTC: 0.25 units ($17,125 value)                                        │
│ - SOL: 100 units ($16,500 value)                                         │
│ - MATIC: 5000 units ($4,250 value)                                       │
│                                                                           │
│ **Riskiest Position: MATIC**                                             │
│ - Annualized volatility: 90%                                             │
│ - Daily VaR (95%): $395.23                                               │
│ - Risk level: 🔴 HIGH                                                    │
│                                                                           │
│ Recommendation: Consider reducing MATIC exposure or hedging...           │
└──────────────────────────────────────────────────────────────────────────┘

Tools Used:
┌─────────────────────────┬──────────────────────┐
│ Tool                    │ Arguments            │
├─────────────────────────┼──────────────────────┤
│ get_portfolio_holdings  │ {}                   │
│ get_portfolio_risk_sum  │ {}                   │
└─────────────────────────┴──────────────────────┘
```

### View Audit Trail

```
You: audit

┌──────────────────────────────────────────────────────────────────────────┐
│ Audit Trail & Verification                                               │
├──────────────────────────────────────────────────────────────────────────┤
│ agent_type: OpenGradient Verified Crypto Agent                          │
│ verification_method: TEE (Trusted Execution Environment)                │
│ settlement_protocol: x402 on-chain payment                              │
│ settlement_chain: Base Sepolia                                          │
│ llm_model: GPT_4_1_2025_04_14                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      User Query                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   LangGraph ReAct Agent                          │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │              OpenGradient LangChain Adapter              │  │
│   │  (Handles TEE inference + x402 payment + verification)   │  │
│   └─────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────────┐
        │ Local    │   │ TEE LLM  │   │ On-Chain     │
        │ Tools    │   │ Inference│   │ ONNX Models  │
        └──────────┘   └──────────┘   └──────────────┘
              │               │               │
              │               ▼               ▼
              │      ┌─────────────────────────────┐
              │      │     x402 Settlement         │
              │      │    (Base Sepolia)           │
              │      └─────────────────────────────┘
              │               │
              └───────────────┼───────────────────────────────────┐
                              ▼                                   │
                    ┌─────────────────┐                          │
                    │ Verified Result │ ◄────────────────────────┘
                    │ + Payment Hash  │
                    └─────────────────┘
```

---

## 📁 Project Structure

```
og-verified-agent/
├── main.py           # Entry point & CLI interface
├── agent.py          # Core agent implementation
├── tools.py          # Local analysis tools
├── onchain_tools.py  # On-chain ONNX model tools
├── config.py         # Configuration management
├── api.py            # FastAPI backend for web UI
├── requirements.txt  # Python dependencies
├── .env.example      # Environment template
├── README.md         # This file
└── frontend/         # Next.js web interface
    ├── src/
    │   ├── app/      # Next.js app router
    │   └── components/
    │       ├── ChatInterface.tsx
    │       ├── PortfolioDashboard.tsx
    │       ├── VerificationBadge.tsx
    │       └── AuditTrail.tsx
    └── package.json
```

---

## 🔧 Configuration Options

| Environment Variable | Description | Default |
|---------------------|-------------|---------|
| `OG_PRIVATE_KEY` | Your OpenGradient private key (required) | - |
| `COINGECKO_API_KEY` | CoinGecko API key for live prices | - |
| `LLM_MODEL` | LLM model to use | `GPT_4_1_2025_04_14` |

### Supported LLM Models

- `GPT_4_1_2025_04_14` - GPT-4.1 (default)
- `CLAUDE_4_0_SONNET` - Claude 4.0 Sonnet
- `GEMINI_2_5_PRO` - Gemini 2.5 Pro
- `GROK_3_BETA` - Grok 3 Beta

---

## 🔗 Resources

- [OpenGradient Documentation](https://docs.opengradient.ai)
- [OpenGradient Faucet](https://faucet.opengradient.ai)
- [OpenGradient Model Hub](https://hub.opengradient.ai)
- [OpenGradient Discord](https://discord.gg/axammqTRDz)

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [OpenGradient](https://opengradient.ai) for the verified AI infrastructure
- [LangChain](https://langchain.com) for the agent framework
- [LangGraph](https://github.com/langchain-ai/langgraph) for the ReAct agent

---

<p align="center">
  <strong>Built with 🔐 on OpenGradient</strong>
</p>
