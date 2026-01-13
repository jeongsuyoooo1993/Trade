import React from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, Truck, Warehouse, ArrowRight } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useContent } from '../context/ContentContext';

const Services = () => {
  const { content } = useContent();
  const { services } = content;

  const icons = [
    <FlaskConical size={32} key="flask" />,
    <Truck size={32} key="truck" />,
    <Warehouse size={32} key="warehouse" />
  ];

  if (!services) return null;

  return (
    <section id="services" className="py-28 bg-slate-50">
      <div className="w-full max-w-[1240px] mx-auto px-6">
        <motion.div 
          className="text-center mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#2763ab]"></div>
            <span className="text-slate-500 font-medium text-sm tracking-wide">{services.sectionTitle}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-normal text-[rgb(36,36,36)] mt-3 break-keep">{services.headline}</h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {services.items?.map((service, index) => {
            const icon = icons[index % icons.length];
            
            return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              whileHover={{ y: -10, transition: { duration: 0.3 } }}
              className="bg-transparent group cursor-pointer text-[rgb(118,118,118)]"
            >
              <div className="bg-slate-100 rounded-2xl overflow-hidden aspect-square mb-6 relative">
                 <ImageWithFallback 
                    src={service.image} 
                    alt={service.title} 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                 />
              </div>
              <h3 className="text-2xl font-medium text-slate-900 mb-3">{service.title}</h3>
              <p className="text-[rgb(118,118,118)] leading-relaxed font-normal text-sm">{service.desc}</p>
            </motion.div>
          )})}
        </div>
      </div>
    </section>
  );
};

export default Services;
