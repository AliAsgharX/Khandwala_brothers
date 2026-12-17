import React from 'react';
import { ArrowRight, Factory, Layers, Utensils, Zap } from 'lucide-react';
import {
  INDUSTRIES,
  WORKFLOW_STEPS,
  type IndustrySector,
  type ProductCategory,
} from '../data/catalog';

interface IndustriesAndWorkflowProps {
  onFilterByIndustry: (category: Exclude<ProductCategory, 'all'>) => void;
}

const IndustryIcon: React.FC<{ iconName: IndustrySector['iconName'] }> = ({ iconName }) => {
  const cls = 'w-7 h-7 text-secondary mb-3 shrink-0';
  switch (iconName) {
    case 'textiles':
      return <Layers className={cls} aria-hidden="true" />;
    case 'sugar':
      return <Factory className={cls} aria-hidden="true" />;
    case 'food':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'power':
      return <Zap className={cls} aria-hidden="true" />;
  }
};

export const IndustriesAndWorkflow: React.FC<IndustriesAndWorkflowProps> = ({
  onFilterByIndustry,
}) => {
  return (
    <>
      {/* 8. INDUSTRIES (4 Cards) */}
      <section
        id="capabilities"
        className="bg-surface-container-low border-y border-outline-variant py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="mb-8">
            <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
              SECTOR EXPERTISE
            </div>
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Industries we power
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INDUSTRIES.map((industry) => (
              <div
                key={industry.id}
                className="bg-surface-container-lowest border border-outline-variant p-5 flex flex-col justify-between"
              >
                <div>
                  <IndustryIcon iconName={industry.iconName} />
                  <h3 className="font-display text-lg font-semibold text-primary">
                    {industry.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                    {industry.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant">
                  <div className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    {industry.keyAlloys}
                  </div>
                  <button
                    type="button"
                    onClick={() => onFilterByIndustry(industry.recommendedCategory)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
                  >
                    <span>View stocked lines</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. HOW TO ORDER (4 Numbered Steps) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-16">
        <div className="mb-8">
          <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
            PROCUREMENT WORKFLOW
          </div>
          <h2
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            How to order
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-outline-variant bg-surface-container-lowest">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div
              key={step.number}
              className={`p-6 border-outline-variant ${
                idx < 3 ? 'border-b lg:border-b-0' : ''
              } ${idx === 2 ? 'sm:border-b-0' : ''} ${
                idx % 2 === 0 ? 'sm:border-r' : 'lg:border-r'
              } ${idx === 3 ? 'lg:border-r-0' : ''}`}
            >
              <div className="font-display text-2xl font-bold text-secondary mb-2 tabular-nums">
                {step.number}
              </div>
              <h3 className="font-display text-lg font-semibold text-primary">{step.title}</h3>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
