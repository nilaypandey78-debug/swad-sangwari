import dishMasalaDosaImg from '../assets/images/dish_masala_dosa_1795878899102.jpg';
import dishPaneerButterMasalaImg from '../assets/images/dish_paneer_butter_masala_1795878898389.jpg';
import dishPaneerTikkaImg from '../assets/images/dish_paneer_tikka_1795878899425.jpg';
import dishVegBiryaniImg from '../assets/images/dish_veg_biryani_1795878898555.jpg';
import dishVegThaliImg from '../assets/images/dish_veg_thali_1795878900198.jpg';
import heroIndianFeastImg from '../assets/images/hero_indian_feast_1795878897701.jpg';

export const HERO_IMAGE = heroIndianFeastImg;

export const POPULAR_DISH_IMAGES: Record<string, string> = {
  'vegetarian-curries-paneer-and-mixed-vegetables-paneer-butter-masala':
    dishPaneerButterMasalaImg,
  'rice-veg-biryani': dishVegBiryaniImg,
  'south-indian-masala-dosa': dishMasalaDosaImg,
  'tandoori-paneer-tikka-8-pcs': dishPaneerTikkaImg,
  'thali-student-thali': dishVegThaliImg,
  'thali-veg-thali': dishVegThaliImg,
  'thali-veg-special-thali': dishVegThaliImg,
};
