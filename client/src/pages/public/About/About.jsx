import React from 'react';
import SEO from '../../../components/common/SEO';
import FAQAccordion from '../../../components/common/FAQAccordion';

// Draft FAQ copy — review/edit answers before publishing.
const ABOUT_FAQ = [
  {
    question: 'Who is Somyalaya?',
    answer: 'Somyalaya is a luxury interior design and architecture marketplace connecting homeowners and businesses with verified designers for residential and commercial projects.',
  },
  {
    question: 'Are the designers on Somyalaya verified?',
    answer: 'Designers are onboarded through Somyalaya\'s network and profile review process. Ask your assigned point of contact for specifics on a designer\'s credentials and past work before starting a project.',
  },
  {
    question: 'What kind of projects does Somyalaya handle?',
    answer: 'From single rooms to full residential and commercial interiors, Somyalaya supports concept, material selection, and execution across a range of project sizes.',
  },
];

const About = () => {
  return (
    <div className="min-h-screen antialiased font-sans px-4 md:px-12 pt-32 md:pt-42 pb-20">
      <SEO
        title="About Us | Somyalaya Interior Design & Architecture"
        description="Somyalaya is a luxury interior design and architecture marketplace connecting homeowners with verified designers for residential and commercial projects across India."
        url="https://www.somyalaya.com/about"
        breadcrumbs={[
          { name: 'Home', url: 'https://www.somyalaya.com/' },
          { name: 'About', url: 'https://www.somyalaya.com/about' },
        ]}
        customSchema={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About Somyalaya",
          url: "https://www.somyalaya.com/about",
        }}
        faq={ABOUT_FAQ}
      />
      <div className="max-w-[900px] mx-auto">
        <h1 className="text-2xl md:text-4xl font-bold uppercase tracking-widest mb-6">
          About Somyalaya
        </h1>
        <p className="text-sm md:text-base leading-relaxed max-w-2xl">
          Somyalaya is a luxury interior design and architecture platform that connects homeowners
          and businesses with verified designers for residential and commercial spaces. From
          concept and material selection to execution, we bring modern luxury and considered
          spatial design to every project.
        </p>
      </div>
      <FAQAccordion items={ABOUT_FAQ} />
    </div>
  );
};

export default About;
