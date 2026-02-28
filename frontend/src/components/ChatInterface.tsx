'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, CheckCircle2, Sparkles, Wrench } from 'lucide-react';
import type { Message } from '@/app/page';
import VerificationBadge from './VerificationBadge';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

export default function ChatInterface({ messages, onSendMessage, isLoading }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const suggestedQueries = [
    'What is my portfolio worth?',
    'Analyze my risk exposure',
    'Show market sentiment',
    'Price check on ETH',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-og-primary/20 to-og-secondary/20 flex items-center justify-center mb-6 glow-border">
              <Sparkles className="w-10 h-10 text-og-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Welcome to OG Verified Agent</h2>
            <p className="text-gray-400 max-w-md mb-8">
              Ask me anything about your crypto portfolio. All responses are cryptographically 
              verified through OpenGradient&apos;s TEE infrastructure.
            </p>
            
            {/* Suggested queries */}
            <div className="grid grid-cols-2 gap-3 max-w-lg">
              {suggestedQueries.map((query, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setInput(query);
                    inputRef.current?.focus();
                  }}
                  className="px-4 py-3 rounded-lg bg-og-card border border-og-border hover:border-og-primary transition-colors text-left text-sm text-gray-300 hover:text-white"
                >
                  {query}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message-enter flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-og-primary text-white'
                    : 'bg-og-card border border-og-border'
                }`}
              >
                {message.role === 'assistant' && message.verified && (
                  <div className="mb-2">
                    <VerificationBadge proof={message.proof} />
                  </div>
                )}
                
                <div className="prose prose-invert prose-sm max-w-none">
                  {message.content.split('\n').map((line, i) => (
                    <p key={i} className="mb-1 last:mb-0">
                      {line.split('**').map((part, j) => 
                        j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                      )}
                    </p>
                  ))}
                </div>

                {message.role === 'assistant' && message.toolsUsed && message.toolsUsed.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-og-border">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                      <Wrench className="w-3 h-3" />
                      Tools used:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {message.toolsUsed.map((tool, index) => (
                        <span
                          key={index}
                          className="px-2 py-0.5 rounded-full bg-og-dark text-xs text-gray-300 border border-og-border"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-2 text-xs text-gray-500">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))
        )}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-og-card border border-og-border rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Analyzing with TEE verification...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your portfolio..."
            rows={1}
            className="w-full px-4 py-3 pr-12 rounded-xl bg-og-card border border-og-border focus:border-og-primary focus:outline-none resize-none text-white placeholder-gray-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-og-primary hover:bg-og-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
        <p className="mt-2 text-xs text-center text-gray-500">
          All responses are verified through OpenGradient TEE • Press Enter to send
        </p>
      </form>
    </div>
  );
}
