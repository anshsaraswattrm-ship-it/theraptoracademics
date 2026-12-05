import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ContactForm from '../components/ContactForm';
import SEO from '../components/SEO';

// Sections
import HeroSection from '../components/HomeSections/HeroSection';
import MarqueeSection from '../components/HomeSections/MarqueeSection';
import StepsSection from '../components/HomeSections/StepsSection';
import CaseStudiesSection from '../components/HomeSections/CaseStudiesSection';
import PartnersSection from '../components/HomeSections/PartnersSection';
import TrendingCoursesSection from '../components/HomeSections/TrendingCoursesSection';
import ReelsSection from '../components/HomeSections/ReelsSection';
import FaqSection from '../components/HomeSections/FaqSection';
import CtaSection from '../components/HomeSections/CtaSection';

const Home = () => {
  return (
    <div className="min-h-screen bg-white font-sans overflow-x-clip">
      <SEO
        title="Study Abroad Consultants in India | The Raptor Academics"
        description="The Raptor Academics helps Indian students plan overseas education with personalised university selection, admission and student visa guidance. Established in 2016. Enquire today."
      />
      <Navbar />
      <HeroSection />
      <MarqueeSection />
      <StepsSection />
      <CaseStudiesSection />
      <PartnersSection />
      <TrendingCoursesSection />
      <ReelsSection />
      <FaqSection />
      <CtaSection />
      <ContactForm />
      <Footer />
    </div>
  );
};

export default Home;