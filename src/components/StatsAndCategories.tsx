import React from 'react';
import {
  ArrowRight,
  Gauge,
  Layers,
  Package,
  Plus,
  Settings2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  STATS_ITEMS,
  type CategoryCard,
  type CategoryIconKey,
  type ProductLine,
} from '../data/catalog';

interface StatsAndCategoriesProps {
  categories: CategoryCard[];
  products: ProductLine[];
  onOpenCategoryPage: (categoryId: string) => void;
  onOpenAddCategory: () => void;
}

const CategoryIcon: React.FC<{ iconName: CategoryIconKey }> = ({ iconName }) => {
  const cls = 'w-7 h-7 text-secondary mb-3';
  switch (iconName) {
    case 'pipes':
      return <Gauge className={cls} aria-hidden="true" />;
    case 'fittings':
      return <Settings2 className={cls} aria-hidden="true" />;
    case 'sheets':
      return <Layers className={cls} aria-hidden="true" />;
    case 'valves':
      return <SlidersHorizontal className={cls} aria-hidden="true" />;
    default:
      return <Package className={cls} aria-hidden="true" />;
  }
};

export const StatsAndCategories: React.FC<StatsAndCategoriesProps> = ({
  categories,
  products,
  onOpenCategoryPage,
  onOpenAddCategory,
}) => {
  return (
    <>
      {/* 5. 4-COLUMN STATS ROW */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12 lg:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-outline-variant bg-surface-container-lowest">
          {STATS_ITEMS.map((stat, idx) => (
            <div
              key={stat.kicker}
              className={`p-6 border-outline-variant ${
                idx < 2 ? 'border-b lg:border-b-0' : ''
              } ${idx % 2 === 0 ? 'border-r' : 'lg:border-r'} ${
                idx === 3 ? 'lg:border-r-0' : ''
              }`}
            >
              <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
                {stat.kicker}
              </div>
              <div className="font-display text-3xl lg:text-4xl font-bold text-primary tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                {stat.description}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. SHOP BY CATEGORY (Dynamic Categories + Separate Page per Category) */}
      <section className="bg-surface-container-low border-y border-outline-variant py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
                INVENTORY ARCHITECTURE
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Shop by category
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm text-on-surface-variant max-w-sm">
                Open any category page to browse products, photos, and add new stock lines.
              </p>
              <button
                type="button"
                onClick={onOpenAddCategory}
                className="px-4 py-2.5 min-h-[44px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Category</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenCategoryPage(cat.id)}
                  className="bg-surface-container-lowest border border-outline-variant hover:border-secondary transition-colors group flex flex-col text-left cursor-pointer"
                >
                  <div className="w-full h-7 bg-surface-container-low border-b border-outline-variant px-3 flex items-center justify-between text-xs font-semibold tracking-wider text-on-surface-variant">
                    <span className="tabular-nums">{cat.code}</span>
                    <span>{cat.standard}</span>
                  </div>
                  <div className="p-5 flex-1 w-full flex flex-col justify-between">
                    <div>
                      <CategoryIcon iconName={cat.iconName} />
                      <h3 className="font-display text-lg font-semibold text-primary group-hover:text-secondary transition-colors">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-outline-variant flex items-center justify-between text-xs font-semibold tracking-wider text-secondary">
                      <span className="tabular-nums">
                        Open page ({count})
                      </span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Inline + Add Category Card */}
            <button
              type="button"
              onClick={onOpenAddCategory}
              className="bg-surface-container-lowest border border-dashed border-outline hover:border-secondary p-5 flex flex-col items-center justify-center text-center min-h-[196px] transition-colors cursor-pointer group"
            >
              <div className="w-10 h-10 bg-surface-container-low border border-outline-variant group-hover:border-secondary flex items-center justify-center mb-2.5">
                <Plus className="w-5 h-5 text-secondary" aria-hidden="true" />
              </div>
              <div className="font-display text-base font-semibold text-primary">
                Add New Category
              </div>
              <p className="text-xs text-on-surface-variant mt-1">
                Create a dedicated category page dynamically
              </p>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
