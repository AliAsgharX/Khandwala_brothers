import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { CLIENT_NAMES, HERO_IMAGES } from '../data/catalog';

export const AboutAndClients: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <>
      {/* 10. ABOUT US */}
      <section
        id="about"
        className="bg-surface-container-low border-y border-outline-variant py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 relative">
              <div className="bg-surface-container-lowest border border-outline-variant p-2">
                {imgFailed ? (
                  <div className="w-full h-80 bg-surface-container flex flex-col items-center justify-center p-6 text-center border border-outline-variant">
                    <Building2 className="w-10 h-10 text-secondary mb-2" aria-hidden="true" />
                    <div className="font-display text-lg font-bold text-primary">
                      Yousuf Khandwala
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      Khandwala Brothers Warehouse · Est. 1972
                    </div>
                  </div>
                ) : (
                  <img
                    src={HERO_IMAGES.executivePortrait.src}
                    alt={HERO_IMAGES.executivePortrait.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-80 object-cover object-top"
                  />
                )}
              </div>
              <div className="absolute bottom-4 right-4 bg-primary-container text-on-primary px-4 py-2 text-sm font-semibold border border-primary">
                Est. 1972
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="text-xs font-bold tracking-[0.15em] text-secondary">
                FAMILY-OWNED METALLURGY
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Built on Yousuf Khandwala&rsquo;s standard of zero compromise.
              </h2>
              <p className="text-sm leading-relaxed text-on-surface-variant">
                Since 1972, Khandwala Brothers has supplied Pakistan&rsquo;s largest manufacturing
                plants with certified stainless steel and aluminum. We never substitute grades,
                never compromise on wall thickness, and stand behind every heat number we ship.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-surface-container-lowest border border-outline-variant p-4">
                  <div className="text-sm font-semibold text-primary mb-1">100% Traceable</div>
                  <div className="text-xs text-on-surface-variant leading-relaxed">
                    Original Mill Test Certificates with every batch.
                  </div>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-4">
                  <div className="text-sm font-semibold text-primary mb-1">Exact Gauge</div>
                  <div className="text-xs text-on-surface-variant leading-relaxed">
                    Micrometer-verified schedules and plate thicknesses.
                  </div>
                </div>
                <div className="bg-surface-container-lowest border border-outline-variant p-4">
                  <div className="text-sm font-semibold text-primary mb-1">Direct Stockist</div>
                  <div className="text-xs text-on-surface-variant leading-relaxed">
                    Zero middlemen—immediate dispatch from our yard.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. CLIENT LOGO STRIP (5 Dashed Boxes) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="text-center text-xs font-bold tracking-[0.15em] text-on-surface-variant mb-6">
          TRUSTED BY LEADING INDUSTRIAL PLANTS
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CLIENT_NAMES.map((client, idx) => (
            <div
              key={client}
              className={`h-16 border border-dashed border-outline-variant bg-surface-container-lowest flex items-center justify-center px-3 text-center text-xs sm:text-sm font-semibold tracking-wider text-on-surface-variant ${
                idx === CLIENT_NAMES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              {client}
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
