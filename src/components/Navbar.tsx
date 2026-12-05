import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  transparent?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ transparent = false }) => {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Sanctuary' },
    { to: '/library', label: 'The Library' },
    { to: '/about', label: 'About' },
    { to: '/legacy', label: 'Leave Your Legacy' },
  ];

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        transparent
          ? 'bg-gradient-to-b from-[#141D22]/65 via-[#141D22]/30 to-transparent'
          : 'bg-[#211A15]/94 backdrop-blur-md border-b border-[#88724D]/25'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 sm:h-18 flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-display text-lg sm:text-xl font-medium tracking-wide text-[#F3EDE0] hover:text-[#D8D0BE] transition-colors"
        >
          The Last Human Library
        </Link>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive(item.to) ? 'page' : undefined}
              className={`text-[13px] font-normal tracking-wide py-1 transition-colors border-b ${
                isActive(item.to)
                  ? 'text-[#F3EDE0] border-[#88724D]'
                  : 'text-[#F3EDE0]/75 border-transparent hover:text-[#F3EDE0]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded text-[#F3EDE0]/90 hover:text-[#F3EDE0] cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-[#1B1714]/95 backdrop-blur-md border-t border-[#88724D]/20 px-6 py-5 flex flex-col gap-3.5"
        >
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`text-sm py-1 ${
                isActive(item.to) ? 'text-[#F3EDE0] font-medium' : 'text-[#D8D0BE]/85'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};
