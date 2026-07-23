// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Ship, Menu, X, ShieldCheck, Anchor } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom'; // ← make sure this is imported where you use Navbar

/**
 * Main public-facing navigation bar
 * - Scroll-aware transparency → solid background
 * - Responsive: desktop nav + mobile drawer
 * - Clean, professional cruise-industry look
 */
export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobile = () => setMobileOpen(false);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Cruises', path: '/cruises' },        // renamed from Destinations
    { label: 'Book Now', path: '/book' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-slate-950/95 backdrop-blur-md border-b border-slate-800/70 shadow-md'
          : 'bg-slate-950/40 backdrop-blur-sm border-b border-slate-700/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group" onClick={closeMobile}>
            <Ship className="w-7 h-7 text-indigo-400 transition-transform group-hover:scale-110" />
            <span className="text-xl md:text-2xl font-bold tracking-tight text-white">
              Cruise<span className="text-indigo-400">Manager</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-9">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `relative text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-indigo-400'
                      : 'text-slate-300 hover:text-slate-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      className={`absolute -bottom-1 left-0 h-0.5 bg-indigo-500 rounded-full transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-5">
            <Link
              to="/admin"
              className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors px-3 py-2 rounded-lg hover:bg-slate-800/50"
            >
              <ShieldCheck size={16} />
              Admin
            </Link>

            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm hover:shadow-md"
            >
              <Anchor size={16} />
              Book a Cruise
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800/50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          mobileOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-slate-950/95 backdrop-blur-lg border-b border-slate-800/70 px-5 py-6 space-y-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              className={({ isActive }) =>
                `block px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300'
                    : 'text-slate-200 hover:bg-slate-800/60 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="pt-4 mt-2 border-t border-slate-800/50 space-y-3">
            <Link
              to="/book"
              onClick={closeMobile}
              className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
            >
              <Anchor size={18} />
              Book a Cruise
            </Link>

            <Link
              to="/admin"
              onClick={closeMobile}
              className="flex items-center justify-center gap-2 w-full py-3 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg font-medium transition-colors"
            >
              <ShieldCheck size={18} />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}