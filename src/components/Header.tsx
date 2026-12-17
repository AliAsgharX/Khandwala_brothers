import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  ArrowRight,
  Building2,
  Factory,
  Home,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Phone,
  X,
} from 'lucide-react';
import { signInWithGoogle, signOutAccount } from '../firebase';

interface HeaderProps {
  activeSection: string;
  user: User | null;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'capabilities', label: 'Capabilities', icon: Factory },
  { id: 'about', label: 'About Us', icon: Building2 },
  { id: 'rfq-desk', label: 'Contact', icon: Mail },
] as const;

export const Header: React.FC<HeaderProps> = ({ activeSection, user, onNavigate }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  const handleNavClick = (sectionId: string) => {
    setDrawerOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      {/* 1. TOP UTILITY BAR */}
      <div className="bg-secondary text-on-secondary w-full border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 h-9 flex justify-between items-center text-xs font-semibold tracking-wider gap-4">
          <div className="flex items-center gap-6">
            <a
              href="tel:+922132417890"
              className="flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">+92 (21) 3241-7890</span>
            </a>
            <a
              href="mailto:sales@khandwalabrothers.com"
              className="hidden sm:flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>sales@khandwalabrothers.com</span>
            </a>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="https://wa.me/923008214567"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>WhatsApp Trade Desk</span>
            </a>
            {user ? (
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={user.email || 'Signed in'}
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{user.displayName || user.email}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="flex items-center gap-1.5 hover:text-secondary-fixed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Catalog Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. STICKY HEADER (TopAppBar) */}
      <header className="bg-surface-container-lowest text-primary sticky top-0 z-40 border-b border-outline-variant">
        <div className="flex justify-between items-center w-full px-6 lg:px-12 max-w-7xl mx-auto h-16 gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-primary hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className="flex items-center gap-3 whitespace-nowrap shrink-0"
            >
              <span className="w-9 h-9 bg-primary-container text-on-primary flex items-center justify-center font-display text-lg font-bold border border-primary shrink-0">
                KB
              </span>
              <span className="font-display text-lg sm:text-xl md:text-2xl font-bold text-primary tracking-tight whitespace-nowrap shrink-0">
                KHANDWALA BROTHERS
              </span>
            </a>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 text-sm font-semibold tracking-wide">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`pb-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-secondary font-bold border-secondary'
                      : 'text-on-surface-variant border-transparent hover:text-primary hover:border-outline-variant'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('rfq-desk')}
              className="bg-primary-container text-on-primary text-xs sm:text-sm font-semibold px-4 sm:px-5 py-2.5 min-h-[40px] hover:bg-secondary transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>RFQ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE / TABLET NAVIGATION DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div
            className="absolute inset-0 bg-primary-container/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative bg-surface-container-lowest text-primary h-full w-72 border-r border-outline-variant flex flex-col p-6 gap-2">
            <div className="flex items-center justify-between pb-4 mb-2 border-b border-outline-variant">
              <span className="font-display text-lg font-bold text-primary">
                KHANDWALA BROTHERS
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`flex items-center gap-3 px-4 py-3 min-h-[44px] text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-surface-container-low text-secondary border border-secondary'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
            <div className="mt-auto pt-4 border-t border-outline-variant text-xs text-on-surface-variant space-y-1.5">
              <div className="font-semibold text-primary">Direct Sales Desk</div>
              <div className="tabular-nums">+92 (21) 3241-7890</div>
              <div>sales@khandwalabrothers.com</div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
