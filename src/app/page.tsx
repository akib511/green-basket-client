import FeaturedCategories from '@/components/home/featured-categories';

import HeroBanner from '@/components/home/HeroBanner';
import PromotionalBanner from '@/components/home/promotional-banner';
import SpecialOffers from '@/components/home/special-offers';
import WhyChooseUs from '@/components/home/why-choose-us';
 import SpecialPromotion from '@/components/home/special-promotion ';

import React from 'react';

import PopularProducts from '@/components/home/PopularProducts';

import Featuredproducts from '@/components/home/featured-products';
import TopCustomers from '@/components/home/top-customers';
import CustomerReviews from '@/components/home/customer-reviews';
import GroceryDeliveryBanner from '@/components/home/GroceryDeliveryBanner';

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
    
          <GroceryDeliveryBanner />

     
    </div>
  );
};

export default HomePage;