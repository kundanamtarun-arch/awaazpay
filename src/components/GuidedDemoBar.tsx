import React from 'react';
import { CheckCircle2, ChevronRight, Play, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage } from '../types';
import { formatLocalDate } from '../data/seedData';

interface DemoStepDef {
  step: number;
  title: string;
  instruction: string;
  targetPage: AppPage;
}

const DEMO_STEPS: DemoStepDef[] = [
  {
    step: 1,
    title: 'Voice Income',
    instruction: 'Say or simulate: "I earned ₹1,500 selling vegetables today."',
    targetPage: 'voice',
  },
  {
    step: 2,
    title: 'Expense Entry',
    instruction: 'Record: "I spent ₹450 buying vegetables."',
    targetPage: 'voice',
  },
  {
    step: 3,
    title: 'Customer Credit',
    instruction: 'Record: "Ramesh bought vegetables worth ₹500 on credit."',
    targetPage: 'voice',
  },
  {
    step: 4,
    title: 'Offline Expense',
    instruction: 'Switch to Offline Mode and save a ₹200 expense locally.',
    targetPage: 'dashboard',
  },
  {
    step: 5,
    title: 'Trust Circle',
    instruction: "Explore Sakhi Women's Savings Circle & verify ledger.",
    targetPage: 'trust-circle',
  },
  {
    step: 6,
    title: 'Awaaz Insights',
    instruction: 'Click "Explain My Finances" for a plain-language summary.',
    targetPage: 'insights',
  },
  {
    step: 7,
    title: 'Financial Identity',
    instruction: 'Preview a monthly report & grant export consent.',
    targetPage: 'reports',
  },
];

export const GuidedDemoBar: React.FC = () => {
  const {
    guidedDemo,
    setGuidedDemoStep,
    markDemoStepDone,
    stopGuidedDemo,
    navigate,
    addTransaction,
    toggleSimulatedOffline,
    simulatedOffline,
  } = useApp();

  if (!guidedDemo.active) return null;

  const activeDef = DEMO_STEPS.find((s) => s.step === guidedDemo.currentStep) || DEMO_STEPS[0];

  const handleGoToStep = (def: DemoStepDef) => {
    setGuidedDemoStep(def.step);
    navigate(def.targetPage);
  };

  const handleQuickRunStep = async () => {
    const today = formatLocalDate(0);
    if (activeDef.step === 1) {
      navigate('voice');
      await addTransaction({
        type: 'income',
        amount: 1500,
        category: 'Sales',
        description: 'Vegetable sales (Demo Voice)',
        date: today,
        paymentStatus: 'paid',
        source: 'demo',
      });
    } else if (activeDef.step === 2) {
      navigate('voice');
      await addTransaction({
        type: 'expense',
        amount: 450,
        category: 'Stock Purchase',
        description: 'Wholesale vegetable purchase (Demo)',
        date: today,
        paymentStatus: 'paid',
        source: 'demo',
      });
    } else if (activeDef.step === 3) {
      navigate('credit-book');
      await addTransaction({
        type: 'credit',
        amount: 500,
        category: 'Customer Credit',
        description: 'Vegetables on credit to Ramesh (Demo)',
        date: today,
        customerId: 'cust-ramesh',
        customerName: 'Ramesh',
        paymentStatus: 'credit',
        source: 'demo',
      });
    } else if (activeDef.step === 4) {
      if (!simulatedOffline) {
        toggleSimulatedOffline(true);
      }
      navigate('dashboard');
      await addTransaction({
        type: 'expense',
        amount: 200,
        category: 'Transport',
        description: 'Offline auto-rickshaw & mandi ice (Demo)',
        date: today,
        paymentStatus: 'paid',
        source: 'demo',
        forceOffline: true,
      });
    } else if (activeDef.step === 5) {
      navigate('trust-circle');
      markDemoStepDone(5);
    } else if (activeDef.step === 6) {
      navigate('insights');
      markDemoStepDone(6);
    } else if (activeDef.step === 7) {
      navigate('reports');
      markDemoStepDone(7);
    }
  };

  return (
    <div className="bg-forest-dark text-white border-b border-white/15 px-4 py-2.5 no-print">
      <div className="max-w-5xl mx-auto flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-lime text-forest text-[10px] font-extrabold shrink-0">
              <Sparkles className="w-3 h-3" />
              DEMO {guidedDemo.completedSteps.length}/7
            </span>
            <span className="text-xs font-bold truncate">
              Step {activeDef.step}: {activeDef.title}
            </span>
            <span className="hidden md:inline text-xs text-white/75 truncate">
              — {activeDef.instruction}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleQuickRunStep}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-lime hover:bg-lime-soft text-forest text-xs font-bold transition"
            >
              <Play className="w-3 h-3 fill-current" />
              Run Step {activeDef.step}
            </button>
            <button
              type="button"
              onClick={() => handleGoToStep(activeDef)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
            >
              Open <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={stopGuidedDemo}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white"
              aria-label="Exit guided demo"
              title="Exit Guided Demo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
          {DEMO_STEPS.map((s) => {
            const done = guidedDemo.completedSteps.includes(s.step);
            const current = guidedDemo.currentStep === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => handleGoToStep(s)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition ${
                  current
                    ? 'bg-white text-forest'
                    : done
                      ? 'bg-emerald/40 text-white'
                      : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3 h-3 text-lime" />
                ) : (
                  <span className="text-[10px] font-bold">{s.step}.</span>
                )}
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
