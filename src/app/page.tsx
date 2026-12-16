import FeaturedCategories from '@/components/home/featured-categories';
import HeroBanner from '@/components/home/HeroBanner';
import SpecialOffers from '@/components/home/special-offers';
import React from 'react';

const HomePage = () => {
  return (
    <div>
     <HeroBanner />
     <FeaturedCategories/>
     <SpecialOffers />
    </div>
  );
};

export default HomePage;