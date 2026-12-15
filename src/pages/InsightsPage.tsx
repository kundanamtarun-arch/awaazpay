import React, { useMemo, useState } from 'react';
import { Send, Sparkles, Square, Volume2 } from 'lucide-react';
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
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);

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
      setTimeout(() => setIsSpeaking(false), 12000);
    }
  };

  const answerQuestion = (qText: string) => {
    const q = qText.trim().toLowerCase();
    if (!q) return;

    if (q.includes('credit') || q.includes('owe') || q.includes('baki') || q.includes('udhar')) {
      const pending = customers.filter((c) => c.outstandingBalance > 0);
      const list = pending
        .map((c) => `${c.name} (₹${c.outstandingBalance.toLocaleString('en-IN')})`)
        .join(', ');
      setAnswer(
        `Customers currently owe ₹${metrics.totalOutstandingCredit.toLocaleString('en-IN')} across ${pending.length} accounts: ${list || 'None'}.`
      );
    } else if (q.includes('stock') || q.includes('spent') || q.includes('expense')) {
      setAnswer(
        `This week your total expenses are ₹${metrics.thisWeekExpense.toLocaleString('en-IN')}, including ₹${metrics.stockSpentThisWeek.toLocaleString('en-IN')} on stock purchases.`
      );
    } else if (q.includes('saving')) {
      setAnswer(
        `Your recorded savings increased by ₹${metrics.monthlySavingsIncrease.toLocaleString('en-IN')} recently.`
      );
    } else {
      setAnswer(
        `This week ${user.businessName} earned ₹${metrics.thisWeekIncome.toLocaleString('en-IN')} and spent ₹${metrics.thisWeekExpense.toLocaleString('en-IN')}, leaving ₹${metrics.thisWeekProfit.toLocaleString('en-IN')} in profit.`
      );
    }
  };

  const quickQuestions = [
    'Who owes me money?',
    'How much did I spend on stock?',
    'What is my profit this week?',
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-emerald">
          Awaaz Intelligence
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-charcoal mt-1">
          Understand your money.
        </h1>
      </div>

      {/* Primary Action Strip */}
      <div className="bg-forest text-white rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-3 divide-x divide-white/15 text-xs">
          <div className="pr-2">
            <div className="text-white/70">Week Income</div>
            <div className="text-base font-bold text-lime tabular-nums mt-0.5">
              ₹{metrics.thisWeekIncome.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="px-3">
            <div className="text-white/70">Week Expense</div>
            <div className="text-base font-bold tabular-nums mt-0.5">
              ₹{metrics.thisWeekExpense.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-white/70">Net Profit</div>
            <div className="text-base font-bold tabular-nums mt-0.5">
              ₹{metrics.thisWeekProfit.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 pt-2 border-t border-white/15">
          <button
            type="button"
            onClick={handleExplainFinances}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-lime hover:bg-lime-soft text-forest font-bold text-xs min-h-[42px]"
          >
            <Sparkles className="w-4 h-4" />
            Explain My Finances
          </button>
          <button
            type="button"
            onClick={handleListenSummary}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-xs min-h-[42px]"
          >
            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
            {isSpeaking ? 'Stop' : 'Listen'}
          </button>
        </div>
      </div>

      {showPlainSummary && (
        <div className="border-l-4 border-forest bg-white p-4 rounded-r-xl border-y border-r border-borderline space-y-1.5 animate-fade-in">
          <div className="text-[11px] font-bold uppercase tracking-wider text-forest">
            Plain-Language Summary
          </div>
          <p className="text-sm text-charcoal leading-relaxed">{summaryText}</p>
        </div>
      )}

      {/* Ask Awaaz */}
      <section className="space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
          Ask Awaaz
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickQuestions.map((qq) => (
            <button
              key={qq}
              type="button"
              onClick={() => {
                setQuestion(qq);
                answerQuestion(qq);
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-borderline hover:border-forest text-xs font-medium text-charcoal min-h-[36px]"
            >
              {qq}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            answerQuestion(question);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about sales, stock, or credit..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-borderline bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald min-h-[44px]"
          />
          <button
            type="submit"
            aria-label="Ask"
            className="px-4 py-2.5 rounded-xl bg-forest text-white font-bold text-xs min-h-[44px] inline-flex items-center gap-1"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {answer && (
          <p className="text-sm text-charcoal bg-white border border-borderline rounded-xl p-3.5 animate-fade-in">
            {answer}
          </p>
        )}
      </section>

      {/* Hairline-divided Insights List */}
      <section className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted">
          Key Observations
        </div>
        <div className="divide-y divide-borderline border-y border-borderline">
          {insights.map((item) => (
            <div key={item.id} className="py-4 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald">
                  {item.title}
                </span>
                {item.metric && (
                  <span className="text-xs font-bold text-charcoal-muted tabular-nums">
                    {item.metric}
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-charcoal">{item.message}</p>
              <p className="text-xs text-charcoal-muted leading-relaxed">{item.suggestion}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
