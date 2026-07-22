import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Visible FAQ accordion. Pass the SAME `items` array you pass to <SEO faq={items} />
 * so the on-page content matches the FAQPage JSON-LD exactly — Google's structured
 * data guidelines require the schema to reflect content that's actually visible
 * on the page, not hidden or invented copy.
 *
 * items: [{ question: string, answer: string }]
 */
export default function FAQAccordion({ items = [], title = 'Frequently Asked Questions', dark = true }) {
  const [openIndex, setOpenIndex] = useState(null);

  if (!items.length) return null;

  const textColor = dark ? '' : '';
  const borderColor = dark ? '' : '';
  const mutedColor = dark ? '' : '';

  return (
    <section className="max-w-[900px] mx-auto px-4 md:px-0 py-16">
      <h2 className={`text-xl md:text-2xl font-bold uppercase tracking-widest mb-8 ${textColor}`}>
        {title}
      </h2>
      <div className={`divide-y ${borderColor} border-t ${borderColor}`}>
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className={`border-b ${borderColor}`}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className={`w-full flex items-center justify-between gap-4 py-5 text-left ${textColor}`}
              >
                <span className="text-sm md:text-base font-semibold">{item.question}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${mutedColor}`}
                />
              </button>
              {isOpen && (
                <p className={`text-sm leading-relaxed pb-5 ${mutedColor}`}>
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
