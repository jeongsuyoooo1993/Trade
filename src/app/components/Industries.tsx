import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

const Industries = () => {
  const { content } = useContent();
  const { industries } = content;

  const listVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  if (!industries) return null;

  return (
    <section id="industries" className="py-28 bg-white relative overflow-hidden">
      <div className="w-full max-w-[1240px] mx-auto px-6 flex flex-col md:flex-row items-center gap-20 relative z-10">
        <div className="md:w-1/2">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-[32px] overflow-hidden"
          >
            {industries.image && (
              <ImageWithFallback 
                src={industries.image} 
                alt="Industrial Innovation" 
                className="w-full min-h-[600px] object-cover hover:scale-105 transition-transform duration-700"
              />
            )}
          </motion.div>
        </div>

        <div className="md:w-1/2">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 mb-6"
          >
            <div className="w-2 h-2 rounded-full bg-[#2763ab]"></div>
            <span className="text-slate-500 font-medium text-sm tracking-wide">{industries.sectionTitle}</span>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-normal text-[#242424] mb-6 leading-tight break-keep"
          >
            {industries.headline}
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 text-lg leading-relaxed mb-10 break-keep"
          >
            {industries.description}
          </motion.p>
          
          <motion.ul 
            variants={listVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="grid sm:grid-cols-1 gap-y-4"
          >
            {industries.items?.map((item, index) => (
              <motion.li 
                key={index} 
                variants={itemVariants}
                className="flex items-start gap-3 group cursor-default"
              >
                <div className="mt-1 min-w-[20px] flex justify-center">
                    <Check className="w-5 h-5 text-[#2763ab]" />
                </div>
                <span className="text-slate-700 text-lg group-hover:text-[#2763ab] transition-colors">{item}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
};

export default Industries;