import React from 'react';
import { motion } from 'framer-motion';
import { useContent } from '../context/ContentContext';

const Stats = () => {
  const { content } = useContent();
  const stats = content.stats.items;

  return (
    <section className="py-20 bg-slate-50 border-b border-slate-100">
      <div className="w-full max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="text-center"
            >
              <h3 className="text-4xl md:text-5xl font-bold text-[#2763ab] mb-2">{stat.value}</h3>
              <p className="text-slate-600 font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
