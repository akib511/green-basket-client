import FeaturedCategories from '@/components/home/featured-categories';

import HeroBanner from '@/components/home/HeroBanner';
import PromotionalBanner from '@/components/home/promotional-banner';
import SpecialOffers from '@/components/home/special-offers';
import WhyChooseUs from '@/components/home/why-choose-us';
 import SpecialPromotion from '@/components/home/special-promotion ';

import React from 'react';

import PopularProducts from '@/components/home/PopularProducts';
import HowItWorks from '@/components/home/how-it-works';
import Featuredproducts from '@/components/home/featured-products';
import TopCustomers from '@/components/home/top-customers';
import CustomerReviews from '@/components/home/customer-reviews';

const HomePage = () => {
  return (
    <div>
     <HeroBanner />
     <WhyChooseUs />
     <FeaturedCategories/>
     <PopularProducts />
     <PromotionalBanner />
     <SpecialOffers />
     <SpecialPromotion />
     <Featuredproducts/>
     <TopCustomers />
     <CustomerReviews/>
     <HowItWorks />
          

     
    </div>
  );
};

export default HomePage;