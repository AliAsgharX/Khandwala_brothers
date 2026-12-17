import React, { useState } from 'react';
import { ArrowRight, CheckSquare, ShieldCheck } from 'lucide-react';
import { HERO_IMAGES } from '../data/catalog';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

interface MosaicImageProps {
  src: string;
  alt: string;
  className: string;
  fallbackLabel: string;
}

const MosaicImage: React.FC<MosaicImageProps> = ({ src, alt, className, fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-surface-container flex flex-col items-center justify-center p-4 text-center border border-outline-variant`}
      >
        <span className="text-xs font-bold tracking-widest text-secondary uppercase">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  return (
    <section
      id="home"
      className="relative bg-surface-container-low border-b border-outline-variant overflow-hidden"
    >
      {/* Concentric Circle Pipe Cross-Section Blueprint Outline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-20 w-[440px] h-[440px] rounded-full border border-outline-variant/60 flex items-center justify-center"
      >
        <div className="w-[340px] h-[340px] rounded-full border border-outline-variant/60 flex items-center justify-center">
          <div className="w-[240px] h-[240px] rounded-full border border-outline-variant/70 flex items-center justify-center">
            <div className="w-[140px] h-[140px] rounded-full border border-secondary/30" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-10 pb-16 lg:pt-12 lg:pb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-surface-container-lowest border border-outline-variant px-3 py-1.5 text-xs font-bold tracking-[0.15em] text-secondary">
              <span>MILL-CERTIFIED METALS</span>
              <span aria-hidden="true">·</span>
              <span>EST. 1972</span>
            </div>

            <h1
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.1] tracking-[-0.03em] text-primary max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Stainless steel and aluminum, ready for your factory.
            </h1>

            <p className="text-base leading-relaxed text-on-surface-variant max-w-xl">
              Direct industrial stockholding of ASTM, AISI, and EN grade pipes, sheets, fittings,
              and valves—dispatched with full Mill Test Certificates.
            </p>

            {/* 3 Check Points */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary">
                <CheckSquare className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>304 / 316L / 6061 Stock</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary">
                <CheckSquare className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>EN 10204 3.1 MTCs</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary">
                <CheckSquare className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>24-Hr Yard Dispatch</span>
              </div>
            </div>

            {/* 2 CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('rfq-desk')}
                className="bg-primary-container text-on-primary text-sm font-semibold px-6 py-3 min-h-[44px] hover:bg-secondary transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="bg-surface-container-lowest text-secondary border-2 border-secondary text-sm font-semibold px-6 py-2.5 min-h-[44px] hover:bg-surface-container transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse 10 Product Lines</span>
              </button>
            </div>
          </div>

          {/* Right Photo Mosaic */}
          <div className="lg:col-span-5 relative pb-4 sm:pb-0">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 bg-surface-container-lowest border border-outline-variant p-1.5">
                <MosaicImage
                  src={HERO_IMAGES.pipesWarehouse.src}
                  alt={HERO_IMAGES.pipesWarehouse.alt}
                  fallbackLabel="ASTM A312 Seamless Pipe Warehouse"
                  className="w-full h-44 object-cover"
                />
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant p-1.5">
                <MosaicImage
                  src={HERO_IMAGES.sheetsPlates.src}
                  alt={HERO_IMAGES.sheetsPlates.alt}
                  fallbackLabel="2B Stainless & 6061 Aluminum Plates"
                  className="w-full h-28 object-cover"
                />
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant p-1.5">
                <MosaicImage
                  src={HERO_IMAGES.flangesValves.src}
                  alt={HERO_IMAGES.flangesValves.alt}
                  fallbackLabel="ANSI Flanges & Ball Valves"
                  className="w-full h-28 object-cover"
                />
              </div>
            </div>

            {/* Anchored Trust Badge */}
            <div className="absolute -bottom-3 left-2 sm:-left-3 bg-primary-container text-on-primary px-4 py-2.5 border border-primary flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-secondary-fixed-dim shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold tracking-wider">50+ years of trusted supply</div>
                <div className="text-xs text-primary-fixed-dim">ISO-grade industrial stockist</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
