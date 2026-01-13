import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Anchor } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: '서비스', id: 'services' },
    { name: '산업 분야', id: 'industries' },
    { name: 'FAQ', id: 'faq' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-white py-4 border-b border-[#F2f2f2]' 
          : 'bg-transparent py-6'
      }`}
    >
      <div className="w-full max-w-[1240px] mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <div 
          className={`text-2xl font-bold tracking-tighter flex items-center cursor-pointer group ${
            isScrolled || isMobileMenuOpen ? 'text-[#242424]' : 'text-white'
          }`}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          APEX<span style={{ color: isScrolled || isMobileMenuOpen ? '#242424' : '#ffffff' }}>TRADE</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => scrollToSection(link.id)}
              className={`text-sm font-normal hover:opacity-70 transition-opacity tracking-wide cursor-pointer ${
                isScrolled ? 'text-[#242424]' : 'text-white'
              }`}
            >
              {link.name}
            </button>
          ))}
          <button 
            onClick={() => scrollToSection('contact')}
            className={`px-6 py-2.5 font-medium text-sm rounded-[999px] transition-colors shadow-lg cursor-pointer ${
              isScrolled 
                ? 'bg-[#2763ab] text-white hover:bg-[#1e4c85]' 
                : 'bg-white text-[#242424] hover:bg-blue-50'
            }`}
          >
            견적 요청
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className={`cursor-pointer transition-colors ${
              isScrolled || isMobileMenuOpen ? 'text-[#242424]' : 'text-white'
            }`}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 space-y-4">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left text-lg font-normal text-[#242424] hover:text-[#2763ab] cursor-pointer"
                >
                  {link.name}
                </button>
              ))}
              <button 
                onClick={() => scrollToSection('contact')}
                className="w-full py-3 text-white bg-[#2763ab] font-medium rounded-[999px] cursor-pointer shadow-lg"
              >
                견적 요청
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
