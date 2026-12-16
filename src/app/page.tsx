import FeaturedCategories from '@/components/home/featured-categories';
import FeaturedProducts from '@/components/home/featured-products';
import HeroBanner from '@/components/home/HeroBanner';
import PromotionalBanner from '@/components/home/promotional-banner';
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
     <PromotionalBanner />
     <FeaturedProducts /> 
    </div>
  );
};

export default HomePage;