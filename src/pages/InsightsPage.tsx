import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Lightbulb,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateFinancialInsights } from '../services/insightsEngine';
import {
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../services/voiceParser';

export const InsightsPage: React.FC = () => {
  const { transactions, customers, user, markDemoStepDone, guidedDemo } = useApp();

  const [showPlainSummary, setShowPlainSummary] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { insights, summaryText, metrics } = useMemo(
    () => generateFinancialInsights(transactions, customers, user.businessName),
    [transactions, customers, user.businessName]
  );

  const handleExplainFinances = () => {
    setShowPlainSummary(true);
    if (guidedDemo.active && guidedDemo.currentStep === 6) {
      markDemoStepDone(6);
    }
  };

  const handleListenSummary = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setShowPlainSummary(true);
    if (isSpeechSynthesisSupported()) {
      setIsSpeaking(true);
      speakText(summaryText, user.language);
      // Reset speaking badge roughly after utterance completes
      setTimeout(() => setIsSpeaking(false), 12000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-forest text-white rounded-3xl p-6 sm:p-8 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-turmeric text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            Awaaz Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Understand Your Business in Simple Words
          </h1>
          <p className="text-sm text-white/85 leading-relaxed">
            Awaaz Intelligence translates your daily sales, stock costs, customer credit, and
            savings into clear everyday insights.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExplainFinances}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-turmeric hover:bg-turmeric-dark text-charcoal font-extrabold text-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Explain My Finances
          </button>
          <button
            type="button"
            onClick={handleListenSummary}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition"
          >
            {isSpeaking ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {isSpeaking ? 'Stop Audio' : 'Listen to Summary'}
          </button>
        </div>
      </div>

      {/* Personalized Plain-Language Explanation */}
      {showPlainSummary && (
        <div className="bg-white rounded-3xl border-2 border-emerald p-6 shadow-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-forest">
              Your Simple Financial Summary
            </h2>
            <button
              type="button"
              onClick={handleListenSummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest-soft text-forest text-xs font-bold"
            >
              <Volume2 className="w-4 h-4" />
              {isSpeaking ? 'Stop Reading' : 'Read Aloud'}
            </button>
          </div>
          <p className="text-base text-charcoal leading-relaxed">{summaryText}</p>
          <p className="text-xs text-charcoal-muted pt-2 border-t border-borderline">
            Note: Insights are computed directly from the transactions you recorded in AwaazPay.
            They do not access external bank accounts or provide guaranteed financial forecasts.
          </p>
        </div>
      )}

      {/* Quick Snapshot */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">This Week Income</div>
          <div className="text-xl font-extrabold text-forest mt-1">
            ₹{metrics.thisWeekIncome.toLocaleString('en-IN')}
          </div>
          <div className="text-xs font-semibold text-emerald-dark mt-0.5">
            {metrics.incomeChangePct >= 0 ? '+' : ''}
            {metrics.incomeChangePct}% vs last week
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">This Week Profit</div>
          <div className="text-xl font-extrabold text-charcoal mt-1">
            ₹{metrics.thisWeekProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-charcoal-muted mt-0.5">
            Expenses: ₹{metrics.thisWeekExpense.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Pending Credit</div>
          <div className="text-xl font-extrabold text-amber-700 mt-1">
            ₹{metrics.totalOutstandingCredit.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-charcoal-muted mt-0.5">
            {metrics.unpaidCustomerCount} without repayment
          </div>
        </div>
        <div className="bg-white rounded-3xl border border-borderline p-4 shadow-card">
          <div className="text-xs font-bold text-charcoal-muted">Month Savings Added</div>
          <div className="text-xl font-extrabold text-emerald-dark mt-1">
            ₹{metrics.monthlySavingsIncrease.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-charcoal-muted mt-0.5">Emergency &amp; SHG goal</div>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {insights.map((item) => {
          const badge = {
            positive: {
              bg: 'bg-emerald-light text-forest',
              icon: CheckCircle2,
            },
            warning: {
              bg: 'bg-turmeric-light text-amber-900',
              icon: AlertTriangle,
            },
            info: {
              bg: 'bg-forest-soft text-forest',
              icon: Info,
            },
          }[item.severity];
          const Icon = badge.icon;

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-borderline p-5 shadow-card flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${badge.bg}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.title}
                  </span>
                  {item.metric && (
                    <span className="text-xs font-extrabold text-charcoal-muted">{item.metric}</span>
                  )}
                </div>
                <p className="text-base font-extrabold text-charcoal leading-snug">{item.message}</p>
              </div>

              <div className="rounded-2xl bg-cream p-3 border border-borderline flex items-start gap-2 text-xs text-charcoal-muted">
                <Lightbulb className="w-4 h-4 text-turmeric-dark shrink-0 mt-0.5" />
                <span>{item.suggestion}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
