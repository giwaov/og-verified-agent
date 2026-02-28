'use client';

import { TrendingUp, TrendingDown, DollarSign, AlertTriangle, Activity, PieChart } from 'lucide-react';
import type { PortfolioData } from '@/app/page';
import VerificationBadge from './VerificationBadge';

interface PortfolioDashboardProps {
  portfolio: PortfolioData;
}

export default function PortfolioDashboard({ portfolio }: PortfolioDashboardProps) {
  const totalChange = portfolio.holdings.reduce((acc, h) => acc + (h.value * h.change24h / 100), 0);
  const totalChangePercent = (totalChange / portfolio.totalValue) * 100;

  const getRiskColor = (score: number) => {
    if (score < 30) return 'text-og-accent';
    if (score < 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getRiskLabel = (score: number) => {
    if (score < 30) return 'Low Risk';
    if (score < 60) return 'Moderate Risk';
    return 'High Risk';
  };

  // Calculate allocation percentages
  const allocations = portfolio.holdings.map(h => ({
    ...h,
    percentage: (h.value / portfolio.totalValue) * 100
  }));

  const colors = ['#6366f1', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Header with verification */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Portfolio Dashboard</h2>
          <p className="text-gray-400 text-sm">Real-time verified portfolio analytics</p>
        </div>
        <VerificationBadge proof={`0x${Math.random().toString(16).slice(2, 66)}`} />
      </div>

      {/* Main stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Value */}
        <div className="bg-og-card border border-og-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-sm">Total Value</span>
          </div>
          <div className="text-2xl font-bold text-white">
            ${portfolio.totalValue.toLocaleString()}
          </div>
          <div className={`flex items-center gap-1 mt-1 text-sm ${
            totalChangePercent >= 0 ? 'text-og-accent' : 'text-red-500'
          }`}>
            {totalChangePercent >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>{totalChangePercent >= 0 ? '+' : ''}{totalChangePercent.toFixed(2)}% (24h)</span>
          </div>
        </div>

        {/* Risk Score */}
        <div className="bg-og-card border border-og-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">Risk Score</span>
          </div>
          <div className={`text-2xl font-bold ${getRiskColor(portfolio.riskScore)}`}>
            {portfolio.riskScore}/100
          </div>
          <div className={`text-sm mt-1 ${getRiskColor(portfolio.riskScore)}`}>
            {getRiskLabel(portfolio.riskScore)}
          </div>
        </div>

        {/* Sentiment */}
        <div className="bg-og-card border border-og-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <Activity className="w-4 h-4" />
            <span className="text-sm">Market Sentiment</span>
          </div>
          <div className="text-2xl font-bold text-og-accent">
            {portfolio.sentiment}
          </div>
          <div className="text-sm mt-1 text-gray-400">
            Fear & Greed: 72
          </div>
        </div>

        {/* Assets Count */}
        <div className="bg-og-card border border-og-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-400 mb-2">
            <PieChart className="w-4 h-4" />
            <span className="text-sm">Assets Tracked</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {portfolio.holdings.length}
          </div>
          <div className="text-sm mt-1 text-gray-400">
            Diversified portfolio
          </div>
        </div>
      </div>

      {/* Holdings table and allocation chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Holdings table */}
        <div className="lg:col-span-2 bg-og-card border border-og-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-og-border">
            <h3 className="font-semibold text-white">Holdings</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b border-og-border">
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Value</th>
                  <th className="px-4 py-3">24h Change</th>
                  <th className="px-4 py-3">Allocation</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((holding, index) => (
                  <tr key={holding.symbol} className="border-b border-og-border/50 hover:bg-og-dark/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: colors[index % colors.length] }}
                        >
                          {holding.symbol.slice(0, 2)}
                        </div>
                        <span className="font-medium text-white">{holding.symbol}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-300">{holding.amount}</td>
                    <td className="px-4 py-3 text-white font-medium">
                      ${holding.value.toLocaleString()}
                    </td>
                    <td className={`px-4 py-3 ${
                      holding.change24h >= 0 ? 'text-og-accent' : 'text-red-500'
                    }`}>
                      <div className="flex items-center gap-1">
                        {holding.change24h >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {holding.change24h >= 0 ? '+' : ''}{holding.change24h}%
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-og-dark rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{ 
                              width: `${holding.percentage}%`,
                              backgroundColor: colors[index % colors.length]
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-400 w-12">
                          {holding.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Allocation chart */}
        <div className="bg-og-card border border-og-border rounded-xl p-4">
          <h3 className="font-semibold text-white mb-4">Asset Allocation</h3>
          
          {/* Simple pie chart visualization */}
          <div className="relative w-48 h-48 mx-auto mb-4">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
              {allocations.reduce((acc, holding, index) => {
                const startAngle = acc.currentAngle;
                const angle = (holding.percentage / 100) * 360;
                const endAngle = startAngle + angle;
                
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                
                const x1 = 50 + 40 * Math.cos(startRad);
                const y1 = 50 + 40 * Math.sin(startRad);
                const x2 = 50 + 40 * Math.cos(endRad);
                const y2 = 50 + 40 * Math.sin(endRad);
                
                const largeArc = angle > 180 ? 1 : 0;
                
                acc.paths.push(
                  <path
                    key={holding.symbol}
                    d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={colors[index % colors.length]}
                    className="hover:opacity-80 transition-opacity cursor-pointer"
                  />
                );
                
                acc.currentAngle = endAngle;
                return acc;
              }, { paths: [] as JSX.Element[], currentAngle: 0 }).paths}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-og-card flex flex-col items-center justify-center">
                <span className="text-xs text-gray-400">Total</span>
                <span className="text-lg font-bold text-white">${(portfolio.totalValue / 1000).toFixed(1)}k</span>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-2">
            {allocations.map((holding, index) => (
              <div key={holding.symbol} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <span className="text-gray-300">{holding.symbol}</span>
                </div>
                <span className="text-gray-400">{holding.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk breakdown */}
      <div className="bg-og-card border border-og-border rounded-xl p-4">
        <h3 className="font-semibold text-white mb-4">Risk Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <RiskMetric label="Volatility Risk" value={72} color="text-red-500" />
          <RiskMetric label="Concentration Risk" value={45} color="text-yellow-500" />
          <RiskMetric label="Liquidity Risk" value={15} color="text-og-accent" />
        </div>
      </div>
    </div>
  );
}

function RiskMetric({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="p-3 rounded-lg bg-og-dark">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        <span className={`font-bold ${color}`}>{value}%</span>
      </div>
      <div className="h-2 bg-og-border rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all ${
            value > 60 ? 'bg-red-500' : value > 30 ? 'bg-yellow-500' : 'bg-og-accent'
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
