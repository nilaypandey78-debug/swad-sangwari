import aboutRestaurantDiningImg from '../assets/images/about_restaurant_dining_1796820386780.jpg';
import dishArtisanPizzaImg from '../assets/images/dish_artisan_pizza_1796820383612.jpg';
import dishCrispyBurgerImg from '../assets/images/dish_crispy_burger_1796820382009.jpg';
import dishIndianDessertImg from '../assets/images/dish_indian_dessert_1796820383545.jpg';
import dishMasalaDosaImg from '../assets/images/dish_masala_dosa_1795878899102.jpg';
import dishPaneerButterMasalaImg from '../assets/images/dish_paneer_butter_masala_1795878898389.jpg';
import dishPaneerTikkaImg from '../assets/images/dish_paneer_tikka_1795878899425.jpg';
import dishRefreshingDrinksImg from '../assets/images/dish_refreshing_drinks_1796820383779.jpg';
import dishVegBiryaniImg from '../assets/images/dish_veg_biryani_1795878898555.jpg';
import dishVegThaliImg from '../assets/images/dish_veg_thali_1795878900198.jpg';
import heroIndianFeastImg from '../assets/images/hero_indian_feast_1795878897701.jpg';
import offerFeastBannerImg from '../assets/images/offer_feast_banner_1796820383855.jpg';

export const HERO_IMAGE = heroIndianFeastImg;
export const ABOUT_DINING_IMAGE = aboutRestaurantDiningImg;
export const OFFER_FEAST_IMAGE = offerFeastBannerImg;

export const POPULAR_DISH_IMAGES: Record<string, string> = {
  'vegetarian-curries-paneer-and-mixed-vegetables-paneer-butter-masala':
    dishPaneerButterMasalaImg,
  'rice-veg-biryani': dishVegBiryaniImg,
  'south-indian-masala-dosa': dishMasalaDosaImg,
  'tandoori-paneer-tikka-8-pcs': dishPaneerTikkaImg,
  'thali-student-thali': dishVegThaliImg,
  'thali-veg-thali': dishVegThaliImg,
  'thali-veg-special-thali': dishVegThaliImg,
  'pizza-veg-pizza': dishArtisanPizzaImg,
  'pizza-cheese-pizza': dishArtisanPizzaImg,
  'pizza-veg-cheese-pizza': dishArtisanPizzaImg,
  'pizza-paneer-capsicum-pizza': dishArtisanPizzaImg,
  'sandwiches-and-burgers-veg-burger': dishCrispyBurgerImg,
  'sandwiches-and-burgers-veg-cheese-burger': dishCrispyBurgerImg,
  'sandwiches-and-burgers-mexican-burger': dishCrispyBurgerImg,
  'desserts-and-sweets-gulab-jamun-2-pcs': dishIndianDessertImg,
  'desserts-and-sweets-kesar-rasmalai-2-pcs': dishIndianDessertImg,
  'desserts-and-sweets-moong-dal-halwa': dishIndianDessertImg,
  'desserts-and-sweets-malai-kulfi': dishIndianDessertImg,
  'beverages-sweet-lassi': dishRefreshingDrinksImg,
  'beverages-virgin-mojito': dishRefreshingDrinksImg,
  'shakes-kesar-pista-shake': dishRefreshingDrinksImg,
  'shakes-cold-coffee-with-ice-cream': dishRefreshingDrinksImg,
};

export function getDishPhoto(dishId: string, categoryId?: string): string | undefined {
  if (POPULAR_DISH_IMAGES[dishId]) {
    return POPULAR_DISH_IMAGES[dishId];
  }
  if (!categoryId) return undefined;
  switch (categoryId) {
    case 'pizza':
      return dishArtisanPizzaImg;
    case 'sandwiches-and-burgers':
      return dishCrispyBurgerImg;
    case 'desserts-and-sweets':
      return dishIndianDessertImg;
    case 'shakes':
    case 'beverages':
      return dishRefreshingDrinksImg;
    case 'south-indian':
      return dishMasalaDosaImg;
    case 'tandoori':
      return dishPaneerTikkaImg;
    case 'thali':
      return dishVegThaliImg;
    case 'rice':
    case 'khichdi':
      return dishVegBiryaniImg;
    case 'vegetarian-curries-paneer-and-mixed-vegetables':
    case 'vegetarian-curries-classic':
    case 'vegetarian-curries-white-gravy':
    case 'dal':
      return dishPaneerButterMasalaImg;
    default:
      return undefined;
  }
}
