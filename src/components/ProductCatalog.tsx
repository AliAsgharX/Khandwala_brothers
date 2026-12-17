import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  FileDown,
  FileSearch,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  type CategoryCard,
  type ProductCategory,
  type ProductLine,
} from '../data/catalog';
import { downloadCataloguePdf } from '../utils/cataloguePdf';

interface ProductCatalogProps {
  categories: CategoryCard[];
  products: ProductLine[];
  activeFilter: ProductCategory;
  onFilterChange: (category: ProductCategory) => void;
  onOpenProductDetail: (productId: string) => void;
  onOpenCategoryPage: (categoryId: string) => void;
  onOpenAddProduct: (categoryId?: string) => void;
  onAddProductToRfq: (boqText: string) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  categories,
  products,
  activeFilter,
  onFilterChange,
  onOpenProductDetail,
  onOpenCategoryPage,
  onOpenAddProduct,
  onAddProductToRfq,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [pdfDownloaded, setPdfDownloaded] = useState(false);

  const filterTabs = useMemo(() => {
    return [
      { key: 'all', label: `All (${products.length})` },
      ...categories.map((c) => ({ key: c.id, label: c.title })),
    ];
  }, [categories, products.length]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory = activeFilter === 'all' || item.category === activeFilter;
      if (!matchesCategory) return false;
      if (!query) return true;
      const searchable = [
        item.code,
        item.standard,
        item.name,
        item.summary,
        ...item.specs,
        ...item.grades,
        ...item.finishes,
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(query);
    });
  }, [products, activeFilter, searchQuery]);

  const handleDownloadPdf = () => {
    downloadCataloguePdf();
    setPdfDownloaded(true);
    setTimeout(() => setPdfDownloaded(false), 3000);
  };

  const handleCustomInquiry = () => {
    onAddProductToRfq(
      'Custom Alloy / Non-Standard Inquiry (e.g. SS 310S, 321, Duplex 2205, or cut-to-length plate): '
    );
  };

  const handleRequestSpecRfq = (product: ProductLine) => {
    onAddProductToRfq(
      `${product.code} — ${product.name} (${product.standard}) | Preferred Grade: ${product.grades[0] || 'Standard'} | Required Size/Qty: `
    );
  };

  return (
    <section id="products" className="max-w-7xl mx-auto px-6 lg:px-12 py-14 lg:py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
            COMPLETE STOCKLIST
          </div>
          <h2
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Everything we supply
          </h2>
        </div>

        {/* Search, Filter & Dynamic Add Controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-stretch sm:items-center">
          <div className="relative flex-1 sm:w-60">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search grade or item..."
              aria-label="Search product catalog by grade, standard, or item"
              className="w-full h-11 pl-9 pr-9 bg-surface-container-lowest border border-outline-variant text-sm text-primary focus:outline-none focus:border-secondary placeholder:text-outline"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenAddProduct(activeFilter === 'all' ? categories[0]?.id : activeFilter)
            }
            className="px-4 h-11 bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div
          role="tablist"
          aria-label="Product category filter"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 max-w-full"
        >
          {filterTabs.map((tab) => {
            const isSelected = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange(tab.key)}
                className={`px-3 py-2 min-h-[40px] text-xs font-semibold tracking-wider border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-surface-container text-secondary border-secondary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-secondary hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeFilter !== 'all' && (
          <button
            type="button"
            onClick={() => onOpenCategoryPage(activeFilter)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary whitespace-nowrap cursor-pointer"
          >
            <span>Open Dedicated Category Page</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Empty Search Result State */}
      {filteredProducts.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant p-8 text-center mb-6">
          <p className="font-display text-lg font-semibold text-primary">
            {searchQuery
              ? `No stocked product lines match "${searchQuery}"`
              : 'No products in this category yet'}
          </p>
          <p className="text-xs text-on-surface-variant mt-1">
            Add a new product specification with photos or reset filters.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('all');
              }}
              className="px-4 py-2 min-h-[40px] border border-secondary bg-surface-container-lowest text-secondary text-xs font-semibold hover:bg-surface-container transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAddProduct(activeFilter === 'all' ? categories[0]?.id : activeFilter)
              }
              className="px-4 py-2 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-surface-container-lowest border border-outline-variant hover:border-secondary transition-colors flex flex-col"
          >
            <div className="h-7 bg-surface-container-low border-b border-outline-variant px-3 flex items-center justify-between text-xs font-semibold tracking-wider text-on-surface-variant">
              <span className="tabular-nums">{product.code}</span>
              <span>{product.standard}</span>
            </div>

            <button
              type="button"
              onClick={() => onOpenProductDetail(product.id)}
              className="block w-full h-36 border-b border-outline-variant overflow-hidden bg-surface-container-low cursor-pointer group"
            >
              <img
                src={product.imageUrl}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-primary">
                  {product.name}
                </h3>
                <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                  {product.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-outline-variant flex items-center justify-between gap-3">
                <div className="text-xs font-semibold text-on-surface-variant truncate">
                  {product.specs.join(' · ') || product.grades.slice(0, 2).join(' · ')}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProductDetail(product.id)}
                    className="text-xs font-semibold text-secondary hover:text-primary transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRequestSpecRfq(product)}
                    className="px-2.5 py-1 border border-secondary text-secondary text-xs font-semibold hover:bg-secondary hover:text-on-secondary transition-colors whitespace-nowrap cursor-pointer"
                  >
                    RFQ
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* 11. Need something not listed? */}
        <div className="bg-surface-container-low border border-dashed border-outline p-5 flex flex-col justify-between">
          <div>
            <FileSearch className="w-7 h-7 text-secondary mb-2.5" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-primary">
              Need something not listed?
            </h3>
            <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
              We source custom alloys (310S, 321, Duplex 2205) and cut-to-length plate profiles on
              request.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCustomInquiry}
            className="mt-4 self-start inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary transition-colors cursor-pointer"
          >
            <span>Submit custom inquiry</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 12. Full catalogue PDF card */}
        <div className="bg-primary-container text-on-primary border border-primary p-5 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold tracking-[0.15em] text-secondary-fixed-dim mb-2">
              TECHNICAL DATABOOK
            </div>
            <h3 className="font-display text-lg font-semibold text-on-primary">
              Full catalogue
            </h3>
            <p className="text-xs text-primary-fixed-dim mt-1.5 leading-relaxed">
              Download our complete weight-per-meter chart, schedule tables, and alloy grade matrix
              (PDF).
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="mt-4 w-full inline-flex items-center justify-between bg-secondary text-on-secondary px-4 py-2.5 min-h-[44px] text-sm font-semibold hover:bg-surface-container-lowest hover:text-primary transition-colors cursor-pointer"
          >
            <span>{pdfDownloaded ? 'Catalogue PDF Downloaded' : 'Download PDF'}</span>
            {pdfDownloaded ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <FileDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
