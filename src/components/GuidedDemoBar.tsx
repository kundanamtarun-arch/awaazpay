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
    <div className="bg-forest text-white border-b border-forest-dark px-4 py-3 no-print">
      <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-turmeric text-charcoal text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              GUIDED DEMO ({guidedDemo.completedSteps.length}/7)
            </span>
            <span className="text-sm font-bold">
              Step {activeDef.step}: {activeDef.title}
            </span>
            <span className="hidden md:inline text-xs text-white/80">— {activeDef.instruction}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleQuickRunStep}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald hover:bg-emerald-dark text-white text-xs font-bold transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Simulate Step {activeDef.step}
            </button>
            <button
              type="button"
              onClick={() => handleGoToStep(activeDef)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition"
            >
              Open Screen <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={stopGuidedDemo}
              className="p-1.5 rounded-xl hover:bg-white/15 text-white/80 hover:text-white"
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
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  current
                    ? 'bg-white text-forest'
                    : done
                      ? 'bg-emerald/30 text-white border border-emerald/50'
                      : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-turmeric" />
                ) : (
                  <span className="w-4 h-4 rounded-full bg-black/20 text-[10px] flex items-center justify-center font-bold">
                    {s.step}
                  </span>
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
