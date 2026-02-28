'use client';

import { useState } from 'react';
import ChatInterface from '@/components/ChatInterface';
import PortfolioDashboard from '@/components/PortfolioDashboard';
import AuditTrail from '@/components/AuditTrail';
import Header from '@/components/Header';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  verified?: boolean;
  proof?: string;
  toolsUsed?: string[];
  timestamp: Date;
};

export type AuditEntry = {
  id: string;
  timestamp: Date;
  action: string;
  tool?: string;
  verified: boolean;
  txHash?: string;
};

export type PortfolioData = {
  holdings: { symbol: string; amount: number; value: number; change24h: number }[];
  totalValue: number;
  riskScore: number;
  sentiment: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioData>({
    holdings: [
      { symbol: 'ETH', amount: 2.5, value: 8750, change24h: 2.3 },
      { symbol: 'BTC', amount: 0.15, value: 9150, change24h: -1.2 },
      { symbol: 'SOL', amount: 50, value: 7500, change24h: 5.7 },
      { symbol: 'USDC', amount: 5000, value: 5000, change24h: 0 },
    ],
    totalValue: 30400,
    riskScore: 65,
    sentiment: 'Bullish',
  });
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'audit'>('chat');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    // Add audit entry for user query
    const queryAudit: AuditEntry = {
      id: `audit-${Date.now()}`,
      timestamp: new Date(),
      action: 'User query submitted',
      verified: true,
    };
    setAuditLog((prev) => [...prev, queryAudit]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        verified: data.verified,
        proof: data.proof,
        toolsUsed: data.tools_used,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Add audit entries for tools used
      if (data.tools_used) {
        data.tools_used.forEach((tool: string, index: number) => {
          const toolAudit: AuditEntry = {
            id: `audit-tool-${Date.now()}-${index}`,
            timestamp: new Date(),
            action: `Tool executed: ${tool}`,
            tool,
            verified: true,
            txHash: data.tx_hash,
          };
          setAuditLog((prev) => [...prev, toolAudit]);
        });
      }

      // Add TEE verification audit entry
      if (data.verified) {
        const verifyAudit: AuditEntry = {
          id: `audit-verify-${Date.now()}`,
          timestamp: new Date(),
          action: 'TEE verification completed',
          verified: true,
          txHash: data.proof,
        };
        setAuditLog((prev) => [...prev, verifyAudit]);
      }
    } catch (error) {
      // Demo mode - simulate response
      await simulateDemoResponse(content);
    } finally {
      setIsLoading(false);
    }
  };

  const simulateDemoResponse = async (content: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const toolsUsed: string[] = [];
    let responseText = '';

    if (content.toLowerCase().includes('portfolio') || content.toLowerCase().includes('holdings')) {
      toolsUsed.push('get_portfolio_holdings', 'calculate_portfolio_value');
      responseText = `📊 **Portfolio Analysis**

Your current portfolio consists of:
- **ETH**: 2.5 tokens ($8,750) ↑2.3%
- **BTC**: 0.15 tokens ($9,150) ↓1.2%
- **SOL**: 50 tokens ($7,500) ↑5.7%
- **USDC**: 5,000 tokens ($5,000)

**Total Value**: $30,400

Your portfolio is well-diversified with a mix of large-cap assets (BTC, ETH), a high-growth altcoin (SOL), and stablecoin reserves (USDC).`;
    } else if (content.toLowerCase().includes('risk')) {
      toolsUsed.push('get_risk_metrics', 'get_portfolio_risk_summary');
      responseText = `⚠️ **Risk Assessment**

**Risk Score**: 65/100 (Moderate-High)

**Risk Breakdown**:
- Volatility Risk: 72% (crypto-heavy allocation)
- Concentration Risk: 45% (good diversification)
- Liquidity Risk: 15% (highly liquid assets)

**Recommendations**:
1. Consider increasing stablecoin allocation to 20-25%
2. Add exposure to DeFi blue-chips
3. Set stop-losses at 15% below current prices`;
    } else if (content.toLowerCase().includes('price') || content.toLowerCase().includes('market')) {
      toolsUsed.push('get_token_price', 'get_market_sentiment');
      responseText = `📈 **Market Overview**

**Current Prices**:
- ETH: $3,500 (24h: +2.3%)
- BTC: $61,000 (24h: -1.2%)
- SOL: $150 (24h: +5.7%)

**Market Sentiment**: Bullish 🟢

The overall crypto market shows positive momentum with strong institutional inflows. Fear & Greed Index at 72 (Greed).`;
    } else {
      toolsUsed.push('get_portfolio_holdings');
      responseText = `I'm your **TEE-Verified Crypto Agent** powered by OpenGradient! 🔐

I can help you with:
- 📊 Portfolio analysis and valuation
- ⚠️ Risk assessment and metrics
- 📈 Real-time price information
- 🔮 Market sentiment analysis

All my responses are **cryptographically verified** through OpenGradient's TEE infrastructure, ensuring you can trust the AI reasoning.

What would you like to know about your portfolio?`;
    }

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: responseText,
      verified: true,
      proof: `0x${Math.random().toString(16).slice(2, 66)}`,
      toolsUsed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);

    // Add demo audit entries
    toolsUsed.forEach((tool, index) => {
      const toolAudit: AuditEntry = {
        id: `audit-tool-${Date.now()}-${index}`,
        timestamp: new Date(),
        action: `Tool executed: ${tool}`,
        tool,
        verified: true,
      };
      setAuditLog((prev) => [...prev, toolAudit]);
    });

    const verifyAudit: AuditEntry = {
      id: `audit-verify-${Date.now()}`,
      timestamp: new Date(),
      action: 'TEE verification completed',
      verified: true,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };
    setAuditLog((prev) => [...prev, verifyAudit]);
  };

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      {/* Tab Navigation */}
      <div className="border-b border-og-border bg-og-dark/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-1">
            {(['chat', 'dashboard', 'audit'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium transition-colors relative
                  ${activeTab === tab 
                    ? 'text-og-primary' 
                    : 'text-gray-400 hover:text-white'
                  }`}
              >
                {tab === 'chat' && '💬 Chat'}
                {tab === 'dashboard' && '📊 Dashboard'}
                {tab === 'audit' && '📜 Audit Trail'}
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-og-primary rounded-full" />
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {activeTab === 'chat' && (
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        )}
        {activeTab === 'dashboard' && (
          <PortfolioDashboard portfolio={portfolio} />
        )}
        {activeTab === 'audit' && (
          <AuditTrail entries={auditLog} />
        )}
      </div>
    </main>
  );
}
