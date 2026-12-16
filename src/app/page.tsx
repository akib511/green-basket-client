import FeaturedCategories from '@/components/home/featured-categories';
import FeaturedProducts from '@/components/home/featured-products';
import HeroBanner from '@/components/home/HeroBanner';
import PromotionalBanner from '@/components/home/promotional-banner';
import SpecialOffers from '@/components/home/special-offers';
import WhyChooseUs from '@/components/home/why-choose-us';
import HowItWorks from '@/components/home/how-it-works';  

import React from 'react';
import RecommendedProducts from '@/components/home/recommended-products';

const HomePage = () => {
  return (
    <div>
     <HeroBanner />
     <FeaturedCategories/>
     <SpecialOffers />
     <WhyChooseUs />
     <PromotionalBanner />
     <FeaturedProducts /> 
     <HowItWorks />
     <RecommendedProducts />
    </div>
  );
};

export default HomePage;