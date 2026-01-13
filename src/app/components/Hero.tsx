import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const Hero = () => {
  const { content } = useContent();
  const { title, subtitle, bgImage, buttonText } = content.hero;

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background with Slow Zoom Effect */}
      <motion.div 
        className="absolute inset-0 z-0"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 20, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url('${bgImage}')` 
          }}
        />
        {/* Dark Overlay for Readability */}
        <div className="absolute inset-0 bg-slate-900/60 mix-blend-multiply" />

      </motion.div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-6 text-center md:text-left">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto text-center"
        >
          <h1 
            className="md:text-7xl text-[64px] font-normal text-white leading-tight mb-4 tracking-tight break-keep"
            dangerouslySetInnerHTML={{ __html: title }}
          />
          <p 
            className="md:text-xl text-[18px] text-white mb-10 max-w-2xl mx-auto leading-relaxed break-keep"
            dangerouslySetInnerHTML={{ __html: subtitle }}
          />
          
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <motion.button 
              style={{ backgroundColor: "#ffffff" }}
              whileHover={{ scale: 1.02, opacity: 0.9 }}
              whileTap={{ scale: 0.98 }}
              className="px-10 py-4 text-[#242424] font-medium rounded-[999px] text-base tracking-wide shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 group cursor-pointer"
              onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {buttonText}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.div 
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white/50 cursor-pointer hover:text-white transition-colors"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        onClick={() => document.getElementById('expertise')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <ChevronDown size={32} />
      </motion.div>
    </section>
  );
};

export default Hero;
