import FeaturedCategories from '@/components/home/featured-categories';
import HeroBanner from '@/components/home/HeroBanner';
import SpecialOffers from '@/components/home/special-offers';
import WhyChooseUs from '@/components/home/why-choose-us';
import React from 'react';

const HomePage = () => {
  return (
    <div>
     <HeroBanner />
     <FeaturedCategories/>
     <SpecialOffers />
     <WhyChooseUs />
    </div>
  );
};

export default HomePage;