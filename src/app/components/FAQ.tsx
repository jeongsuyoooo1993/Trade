import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number>(-1);
  const { content } = useContent();
  const { faq } = content;
  
  if (!faq) return null;

  return (
    <section id="faq" className="py-28 bg-slate-50">
      <div className="w-full max-w-[1240px] mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-nomal text-slate-900">{faq.title}</h2>
        </div>

        <div className="border-t border-slate-200">
          {faq.items?.map((item, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="border-b border-slate-200"
            >
              <button 
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full flex justify-between items-start py-6 text-left focus:outline-none group cursor-pointer"
              >
                <span className="text-xl font-medium text-slate-900 pr-8">{item.q}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 45 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Plus className="w-6 h-6 text-slate-900" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="pb-6 text-slate-600 leading-relaxed text-base">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
