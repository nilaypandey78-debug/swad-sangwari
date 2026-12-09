import type { MenuCategory, MenuItem, TableInfo } from "../types.ts";

export const INITIAL_CATEGORIES: MenuCategory[] = [
  {
    "id": "rice",
    "name": "Rice"
  },
  {
    "id": "dal",
    "name": "Dal"
  },
  {
    "id": "raita",
    "name": "Raita"
  },
  {
    "id": "roti-and-indian-breads",
    "name": "Roti & Indian Breads"
  },
  {
    "id": "salad",
    "name": "Salad"
  },
  {
    "id": "papad",
    "name": "Papad"
  },
  {
    "id": "vegetarian-curries-classic",
    "name": "Vegetarian Curries – Classic"
  },
  {
    "id": "vegetarian-curries-white-gravy",
    "name": "Vegetarian Curries – White Gravy"
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables",
    "name": "Vegetarian Curries – Paneer & Mixed Vegetables"
  },
  {
    "id": "tandoori",
    "name": "Tandoori"
  },
  {
    "id": "khichdi",
    "name": "Khichdi"
  },
  {
    "id": "thali",
    "name": "Thali"
  },
  {
    "id": "south-indian",
    "name": "South Indian",
    "notes": [
      "Extra charge applies to all disposable items."
    ]
  },
  {
    "id": "chinese",
    "name": "Chinese"
  },
  {
    "id": "rolls",
    "name": "Rolls"
  },
  {
    "id": "pasta",
    "name": "Pasta"
  },
  {
    "id": "veg-momos",
    "name": "Veg Momos"
  },
  {
    "id": "veg-lollipop",
    "name": "Veg Lollipop"
  },
  {
    "id": "pizza",
    "name": "Pizza"
  },
  {
    "id": "shakes",
    "name": "Shakes"
  },
  {
    "id": "sandwiches-and-burgers",
    "name": "Sandwiches & Burgers"
  },
  {
    "id": "beverages",
    "name": "Beverages"
  },
  {
    "id": "snacks",
    "name": "Snacks"
  },
  {
    "id": "soups",
    "name": "Soups"
  },
  {
    "id": "desserts-and-sweets",
    "name": "Desserts & Sweets"
  }
];

export const INITIAL_ITEMS: MenuItem[] = [
  {
    "id": "rice-plain-rice",
    "name": "Plain Rice",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      100,
      60
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "rice-jeera-rice",
    "name": "Jeera Rice",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      120,
      70
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "rice-ghee-rice",
    "name": "Ghee Rice",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      140,
      80
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "rice-onion-tomato-rice",
    "name": "Onion Tomato Rice",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "rice-curd-rice",
    "name": "Curd Rice",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "rice-veg-pulao",
    "name": "Veg Pulao",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      160,
      100
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "rice-kashmiri-pulao",
    "name": "Kashmiri Pulao",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "rice-kaju-pulao",
    "name": "Kaju Pulao",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "rice-veg-shahi-pulao",
    "name": "Veg Shahi Pulao",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "rice-green-peas-pulao",
    "name": "Green Peas Pulao",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "rice-veg-biryani",
    "name": "Veg Biryani",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      160,
      100
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "rice-hyderabadi-biryani",
    "name": "Hyderabadi Biryani",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "rice-paneer-biryani",
    "name": "Paneer Biryani",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "rice-mushroom-biryani",
    "name": "Mushroom Biryani",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "rice-extra-raita",
    "name": "Extra Raita",
    "categoryId": "rice",
    "categoryName": "Rice",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "dal-hyderabadi-dal",
    "name": "Hyderabadi Dal",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "dal-dal-makhani",
    "name": "Dal Makhani",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "dal-plain-dal",
    "name": "Plain Dal",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "dal-dal-fry",
    "name": "Dal Fry",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      130,
      70
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "dal-dal-butter-tikka",
    "name": "Dal Butter Tikka",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      150,
      80
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "dal-dal-butter-fry",
    "name": "Dal Butter Fry",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      140,
      80
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "dal-dal-butter-tadka",
    "name": "Dal Butter Tadka",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      160,
      90
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "dal-dal-lahsuniya",
    "name": "Dal Lahsuniya",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      150,
      80
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "dal-extra-tadka",
    "name": "Extra Tadka",
    "categoryId": "dal",
    "categoryName": "Dal",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "raita-plain-dahi",
    "name": "Plain Dahi",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      70,
      50
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "raita-plain-raita",
    "name": "Plain Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      80,
      50
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "raita-mix-raita",
    "name": "Mix Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "raita-kheera-raita",
    "name": "Kheera Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "raita-onion-raita",
    "name": "Onion Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "raita-boondi-raita",
    "name": "Boondi Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "raita-fruit-raita",
    "name": "Fruit Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "raita-pineapple-raita",
    "name": "Pineapple Raita",
    "categoryId": "raita",
    "categoryName": "Raita",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-roti-tandoori-tawa",
    "name": "Roti (Tandoori/Tawa)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      15
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-butter-roti-tandoori-tawa",
    "name": "Butter Roti (Tandoori/Tawa)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-missi-roti",
    "name": "Missi Roti",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      25
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-plain-naan-1-pc",
    "name": "Plain Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-butter-naan-1-pc",
    "name": "Butter Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-garlic-naan-1-pc",
    "name": "Garlic Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-kashmiri-naan-1-pc",
    "name": "Kashmiri Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      85
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-veg-stuffed-naan-1-pc",
    "name": "Veg Stuffed Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      75
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-paneer-naan-1-pc",
    "name": "Paneer Naan (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-butter-kulcha-1-pc",
    "name": "Butter Kulcha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      45
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-masala-kulcha-1-pc",
    "name": "Masala Kulcha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-paneer-kulcha-1-pc",
    "name": "Paneer Kulcha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-paneer-kulcha-alternative-listing",
    "name": "Paneer Kulcha (alternative listing)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-veg-stuffed-kulcha-1-pc",
    "name": "Veg Stuffed Kulcha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-mughlai-paratha",
    "name": "Mughlai Paratha",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-aloo-paratha-1-pc",
    "name": "Aloo Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-lachha-paratha-1-pc",
    "name": "Lachha Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-gobi-paratha-1-pc",
    "name": "Gobi Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-onion-paratha-1-pc",
    "name": "Onion Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-paneer-paratha-1-pc",
    "name": "Paneer Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-sattu-paratha-1-pc",
    "name": "Sattu Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-plain-paratha-1-pc",
    "name": "Plain Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      40
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-mix-paratha-1-pc",
    "name": "Mix Paratha (1 pc)",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "roti-and-indian-breads-extra-dahi",
    "name": "Extra Dahi",
    "categoryId": "roti-and-indian-breads",
    "categoryName": "Roti & Indian Breads",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "salad-green-salad",
    "name": "Green Salad",
    "categoryId": "salad",
    "categoryName": "Salad",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "salad-green-salad-small",
    "name": "Green Salad (Small)",
    "categoryId": "salad",
    "categoryName": "Salad",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "salad-onion-salad",
    "name": "Onion Salad",
    "categoryId": "salad",
    "categoryName": "Salad",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "salad-kachumber-salad",
    "name": "Kachumber Salad",
    "categoryId": "salad",
    "categoryName": "Salad",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "papad-papad-dry",
    "name": "Papad Dry",
    "categoryId": "papad",
    "categoryName": "Papad",
    "prices": [
      25
    ],
    "available": true
  },
  {
    "id": "papad-papad-fry",
    "name": "Papad Fry",
    "categoryId": "papad",
    "categoryName": "Papad",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "papad-papad-masala",
    "name": "Papad Masala",
    "categoryId": "papad",
    "categoryName": "Papad",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-gobhi-masala",
    "name": "Gobhi Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-gobhi-aloo-matar",
    "name": "Gobhi Aloo Matar",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-boondi-kadhi",
    "name": "Boondi Kadhi",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-pakoda-kadhi",
    "name": "Pakoda Kadhi",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-bhindi-masala",
    "name": "Bhindi Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-plain-palak",
    "name": "Plain Palak",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-palak-kofta",
    "name": "Palak Kofta",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-palak-cream",
    "name": "Palak Cream",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-palak-aloo",
    "name": "Palak Aloo",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-palak-mushroom-masala",
    "name": "Palak Mushroom Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-palak-lahsuniya",
    "name": "Palak Lahsuniya",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-aloo-stuff-dum",
    "name": "Aloo Stuff Dum",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-stuff-capsicum",
    "name": "Stuff Capsicum",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-stuff-shimla-corn",
    "name": "Stuff Shimla Corn",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-kaju-curry",
    "name": "Kaju Curry",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      270
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-kaju-masala",
    "name": "Kaju Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      280
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-kaju-butter-masala",
    "name": "Kaju Butter Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      290
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-kaju-paneer-masala",
    "name": "Kaju Paneer Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      300
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-masala",
    "name": "Mushroom Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-do-pyaza",
    "name": "Mushroom Do Pyaza",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-kadhai",
    "name": "Mushroom Kadhai",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-matar-masala",
    "name": "Mushroom Matar Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-butter-masala",
    "name": "Mushroom Butter Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-classic-mushroom-banjara-masala",
    "name": "Mushroom Banjara Masala",
    "categoryId": "vegetarian-curries-classic",
    "categoryName": "Vegetarian Curries – Classic",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-shahi-paneer",
    "name": "Shahi Paneer",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-shahi-kotta",
    "name": "Shahi Kotta",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-malai-kotta",
    "name": "Malai Kotta",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-shimla-malai-masala",
    "name": "Shimla Malai Masala",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-corn-methi-malai",
    "name": "Corn Methi Malai",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-matar-methi-malai",
    "name": "Matar Methi Malai",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-paneer-shahi-kotta",
    "name": "Paneer Shahi Kotta",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-paneer-methi-malai",
    "name": "Paneer Methi Malai",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-veg-jaipuri-masala",
    "name": "Veg Jaipuri Masala",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-veg-navratan-korma",
    "name": "Veg Navratan Korma",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-veg-nargishi-korma",
    "name": "Veg Nargishi Korma",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-white-gravy-aloo-dum-kashmiri",
    "name": "Aloo Dum Kashmiri",
    "categoryId": "vegetarian-curries-white-gravy",
    "categoryName": "Vegetarian Curries – White Gravy",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-kofta",
    "name": "Veg Kofta",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-jhali-frezy",
    "name": "Veg Jhali Frezy",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-do-pyaza",
    "name": "Veg Do Pyaza",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-butter-masala",
    "name": "Veg Butter Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-chatpata",
    "name": "Veg Chatpata",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-hara-bhara-masala",
    "name": "Veg Hara Bhara Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-mushroom-masala",
    "name": "Veg Mushroom Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-jareena",
    "name": "Veg Jareena",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-banjara-masala",
    "name": "Veg Banjara Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-akbari-masala",
    "name": "Veg Akbari Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-seek-masala",
    "name": "Veg Seek Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-kadhai",
    "name": "Veg Kadhai",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-kolapuri",
    "name": "Veg Kolapuri",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-tiranga",
    "name": "Veg Tiranga",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      350
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-veg-swad-sangwari",
    "name": "Veg Swad Sangwari",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-mix-veg",
    "name": "Mix Veg",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-mix-veg-with-corn",
    "name": "Mix Veg with Corn",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-jhal-frezy",
    "name": "Paneer Jhal Frezy",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-masala",
    "name": "Paneer Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-kadhai",
    "name": "Paneer Kadhai",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-butter-masala",
    "name": "Paneer Butter Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230,
      120
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-do-pyaza",
    "name": "Paneer Do Pyaza",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-kofta",
    "name": "Paneer Kofta",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-punjabi",
    "name": "Paneer Punjabi",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-keema",
    "name": "Paneer Keema",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-bhujia",
    "name": "Paneer Bhujia",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-chatpata",
    "name": "Paneer Chatpata",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-rasanda",
    "name": "Paneer Rasanda",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-handi",
    "name": "Paneer Handi",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-kolapuri",
    "name": "Paneer Kolapuri",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-mushroom-masala",
    "name": "Paneer Mushroom Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-mushroom-taj",
    "name": "Paneer Mushroom Taj",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-mushroom-butter-masala",
    "name": "Paneer Mushroom Butter Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-banjara-masala",
    "name": "Paneer Banjara Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-tikka-masala",
    "name": "Paneer Tikka Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      380
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-tikka-butter-masala",
    "name": "Paneer Tikka Butter Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      400
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-lawbdaar",
    "name": "Paneer Lawbdaar",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      400
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-mumtaj",
    "name": "Paneer Mumtaj",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      270
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-paneer-capsicum",
    "name": "Paneer Capsicum",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-matar-paneer",
    "name": "Matar Paneer",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-corn-palak",
    "name": "Corn Palak",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-daily-corn-masala",
    "name": "Daily Corn Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-green-peas-masala",
    "name": "Green Peas Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-chana-masala",
    "name": "Chana Masala",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      200,
      120
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-aloo-dum",
    "name": "Aloo Dum",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-aloo-matar",
    "name": "Aloo Matar",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-aloo-bhujia",
    "name": "Aloo Bhujia",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-aloo-jeera",
    "name": "Aloo Jeera",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-aloo-do-pyaza",
    "name": "Aloo Do Pyaza",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-gobhi-aloo",
    "name": "Gobhi Aloo",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "vegetarian-curries-paneer-and-mixed-vegetables-gobhi-matar",
    "name": "Gobhi Matar",
    "categoryId": "vegetarian-curries-paneer-and-mixed-vegetables",
    "categoryName": "Vegetarian Curries – Paneer & Mixed Vegetables",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-tikka-8-pcs",
    "name": "Paneer Tikka (8 pcs)",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      250
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "tandoori-paneer-sheekh-kabab",
    "name": "Paneer Sheekh Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-methi-kabab",
    "name": "Paneer Methi Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-hara-bhara-kabab",
    "name": "Paneer Hara Bhara Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "tandoori-corn-sheekh-kabab",
    "name": "Corn Sheekh Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-malai-kabab",
    "name": "Paneer Malai Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      350
    ],
    "available": true
  },
  {
    "id": "tandoori-mushroom-tikka",
    "name": "Mushroom Tikka",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      300
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-murg-bhatti-kabab",
    "name": "Paneer Murg Bhatti Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      380
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-lahsuniya-kabab",
    "name": "Paneer Lahsuniya Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      300
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-murg-lahsuniya-kabab",
    "name": "Paneer Murg Lahsuniya Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      360
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-haryali-tikka",
    "name": "Paneer Haryali Tikka",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      350
    ],
    "available": true
  },
  {
    "id": "tandoori-paneer-haryali-malai-kabab",
    "name": "Paneer Haryali Malai Kabab",
    "categoryId": "tandoori",
    "categoryName": "Tandoori",
    "prices": [
      380
    ],
    "available": true
  },
  {
    "id": "khichdi-veg-khichadi",
    "name": "Veg Khichadi",
    "categoryId": "khichdi",
    "categoryName": "Khichdi",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "khichdi-dal-khichadi",
    "name": "Dal Khichadi",
    "categoryId": "khichdi",
    "categoryName": "Khichdi",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "khichdi-plain-khichadi",
    "name": "Plain Khichadi",
    "categoryId": "khichdi",
    "categoryName": "Khichdi",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "khichdi-palak-khichadi",
    "name": "Palak Khichadi",
    "categoryId": "khichdi",
    "categoryName": "Khichdi",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "thali-student-thali",
    "name": "Student Thali",
    "categoryId": "thali",
    "categoryName": "Thali",
    "prices": [
      150
    ],
    "description": "Tandoori roti (1), plain rice, dal fry, 2 sabji, papad, salad, raita.",
    "note": "one-time meal",
    "available": true,
    "popular": true
  },
  {
    "id": "thali-veg-thali",
    "name": "Veg Thali",
    "categoryId": "thali",
    "categoryName": "Thali",
    "prices": [
      180
    ],
    "description": "Tandoori and tawa roti (2), jeera rice, dal fry, 2 sabji, papad, salad, raita.",
    "note": "one-time meal",
    "available": true
  },
  {
    "id": "thali-veg-special-thali",
    "name": "Veg Special Thali",
    "categoryId": "thali",
    "categoryName": "Thali",
    "prices": [
      230
    ],
    "description": "Roti (1), veg biryani, 1 masala kulcha, dal fry, 2 sabji, sweet papad, salad, raita.",
    "note": "one-time meal",
    "available": true
  },
  {
    "id": "thali-extra-butter",
    "name": "Extra butter",
    "categoryId": "thali",
    "categoryName": "Thali",
    "prices": [
      5
    ],
    "note": "per roti",
    "available": true
  },
  {
    "id": "south-indian-idly",
    "name": "Idly",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      40,
      25
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "south-indian-idly-fry",
    "name": "Idly Fry",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "south-indian-idly-vada",
    "name": "Idly Vada",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "south-indian-idly-manchurian",
    "name": "Idly Manchurian",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-sambhar-vada",
    "name": "Sambhar Vada",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      50,
      30
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "south-indian-dahi-vada",
    "name": "Dahi Vada",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      80,
      50
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "south-indian-veg-upma",
    "name": "Veg Upma",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-veg-mix-uttapam",
    "name": "Veg Mix Uttapam",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "south-indian-butter-uttapam",
    "name": "Butter Uttapam",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-onion-uttapam",
    "name": "Onion Uttapam",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-paneer-uttapam",
    "name": "Paneer Uttapam",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      130
    ],
    "available": true
  },
  {
    "id": "south-indian-plain-dosa",
    "name": "Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "south-indian-butter-plain-dosa",
    "name": "Butter Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "south-indian-cheese-plain-dosa",
    "name": "Cheese Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "south-indian-paneer-plain-dosa",
    "name": "Paneer Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-plain-dosa",
    "name": "Pepper Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-cheese-plain-dosa",
    "name": "Pepper Cheese Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-butter-plain-dosa",
    "name": "Pepper Butter Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      110
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-paneer-plain-dosa",
    "name": "Pepper Paneer Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      110
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-plain-dosa",
    "name": "Rava Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-butter-plain-dosa",
    "name": "Rava Butter Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-cheese-plain-dosa",
    "name": "Rava Cheese Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-peri-peri-plain-dosa",
    "name": "Rava Peri Peri Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      110
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-paneer-plain-dosa",
    "name": "Rava Paneer Plain Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      110
    ],
    "available": true
  },
  {
    "id": "south-indian-masala-dosa",
    "name": "Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      70
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "south-indian-butter-masala-dosa",
    "name": "Butter Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "south-indian-cheese-masala-dosa",
    "name": "Cheese Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "south-indian-onion-masala-dosa",
    "name": "Onion Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "south-indian-paneer-masala-dosa",
    "name": "Paneer Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "south-indian-peri-peri-masala-dosa",
    "name": "Peri Peri Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "south-indian-maharaja-masala-dosa",
    "name": "Maharaja Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      130
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-masala-dosa",
    "name": "Rava Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-onion-masala-dosa",
    "name": "Rava Onion Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      130
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-cheese-masala-dosa",
    "name": "Rava Cheese Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-paneer-masala-dosa",
    "name": "Rava Paneer Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-cheese-onion-masala-dosa",
    "name": "Rava Cheese Onion Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "south-indian-rava-pepper-masala-dosa",
    "name": "Rava Pepper Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-cheese-masala-dosa",
    "name": "Pepper Cheese Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      130
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-paneer-onion-masala-dosa",
    "name": "Pepper Paneer Onion Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-onion-masala-dosa",
    "name": "Pepper Onion Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "south-indian-pepper-peri-peri-masala-dosa",
    "name": "Pepper Peri Peri Masala Dosa",
    "categoryId": "south-indian",
    "categoryName": "South Indian",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chowmein",
    "name": "Veg Chowmein",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "chinese-veg-mix-chowmein",
    "name": "Veg Mix Chowmein",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "chinese-veg-paneer-chowmein",
    "name": "Veg Paneer Chowmein",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-chowmein",
    "name": "Mushroom Chowmein",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "chinese-hakka-noodles",
    "name": "Hakka Noodles",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chilly-garlic-noodles",
    "name": "Veg Chilly Garlic Noodles",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-veg-mix-chilly-garlic-noodles",
    "name": "Veg Mix Chilly Garlic Noodles",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "chinese-veg-sezwan-noodles",
    "name": "Veg Sezwan Noodles",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-veg-mix-sezwan-noodles",
    "name": "Veg Mix Sezwan Noodles",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chow-chow",
    "name": "Veg Chow Chow",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "chinese-veg-mix-chow-chow",
    "name": "Veg Mix Chow Chow",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-chow-chow",
    "name": "Paneer Chow Chow",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chopsy",
    "name": "Veg Chopsy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-veg-american-chopsy",
    "name": "Veg American Chopsy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-veg-manchurian-12-pcs",
    "name": "Veg Manchurian (12 pcs)",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "chinese-paneer-manchurian-10-pcs",
    "name": "Paneer Manchurian (10 pcs)",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-manchurian",
    "name": "Mushroom Manchurian",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-goshi-manchurian",
    "name": "Goshi Manchurian",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chilly-dry-12-pcs",
    "name": "Veg Chilly Dry (12 pcs)",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chilly-gravy-12-pcs",
    "name": "Veg Chilly Gravy (12 pcs)",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-chana-chilly-dry",
    "name": "Chana Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "chinese-chana-chilly-gravy",
    "name": "Chana Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-potato-chilly-dry",
    "name": "Potato Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      210
    ],
    "available": true
  },
  {
    "id": "chinese-potato-chilly-gravy",
    "name": "Potato Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-chilly-dry",
    "name": "Paneer Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-chilly-gravy",
    "name": "Paneer Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-chilly-dry",
    "name": "Mushroom Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-chilly-gravy",
    "name": "Mushroom Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-sweet-corn-chilly-dry",
    "name": "Sweet Corn Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-sweet-corn-chilly-gravy",
    "name": "Sweet Corn Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-baby-corn-chilly-crispy",
    "name": "Baby Corn Chilly Crispy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-baby-corn-chilly-gravy",
    "name": "Baby Corn Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-veg-crispy",
    "name": "Veg Crispy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "chinese-sweet-corn-with-salted-pepper",
    "name": "Sweet Corn with Salted Pepper",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-chana-roasted",
    "name": "Chana Roasted",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-65",
    "name": "Paneer 65",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-salted-pepper",
    "name": "Mushroom Salted Pepper",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-salted-pepper",
    "name": "Paneer Salted Pepper",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      240
    ],
    "available": true
  },
  {
    "id": "chinese-veg-fried-rice",
    "name": "Veg Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      190
    ],
    "available": true
  },
  {
    "id": "chinese-veg-mix-fried-rice",
    "name": "Veg Mix Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-fried-rice",
    "name": "Paneer Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "chinese-mushroom-fried-rice",
    "name": "Mushroom Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "chinese-manchurian-fried-rice",
    "name": "Manchurian Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      280
    ],
    "available": true
  },
  {
    "id": "chinese-veg-chilly-fried-rice",
    "name": "Veg Chilly Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "chinese-veg-shezwan-fried-rice",
    "name": "Veg Shezwan Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "chinese-veg-shezwan-mix-fried-rice",
    "name": "Veg Shezwan Mix Fried Rice",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-mushroom-chilly-dry",
    "name": "Paneer Mushroom Chilly Dry",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "chinese-paneer-mushroom-chilly-gravy",
    "name": "Paneer Mushroom Chilly Gravy",
    "categoryId": "chinese",
    "categoryName": "Chinese",
    "prices": [
      270
    ],
    "available": true
  },
  {
    "id": "rolls-veg-roll",
    "name": "Veg Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "rolls-veg-spring-roll",
    "name": "Veg Spring Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "rolls-veg-mushroom-roll",
    "name": "Veg Mushroom Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "rolls-veg-mixed-roll",
    "name": "Veg Mixed Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      130
    ],
    "available": true
  },
  {
    "id": "rolls-paneer-roll",
    "name": "Paneer Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "rolls-paneer-mushroom-roll",
    "name": "Paneer Mushroom Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "rolls-veg-cheese-roll",
    "name": "Veg Cheese Roll",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "rolls-extra-cheese",
    "name": "Extra Cheese",
    "categoryId": "rolls",
    "categoryName": "Rolls",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "pasta-red-sauce-pasta",
    "name": "Red Sauce Pasta",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      170
    ],
    "available": true
  },
  {
    "id": "pasta-white-sauce-pasta",
    "name": "White Sauce Pasta",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "pasta-veggie-pasta",
    "name": "Veggie Pasta",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      170
    ],
    "available": true
  },
  {
    "id": "pasta-pasta-mix",
    "name": "Pasta Mix",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pasta-penne-pasta",
    "name": "Penne Pasta",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "pasta-extra-cheese",
    "name": "Extra Cheese",
    "categoryId": "pasta",
    "categoryName": "Pasta",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "veg-momos-veg-momo-6-pcs",
    "name": "Veg Momo (6 pcs)",
    "categoryId": "veg-momos",
    "categoryName": "Veg Momos",
    "prices": [
      100
    ],
    "available": true,
    "popular": true
  },
  {
    "id": "veg-momos-veg-fry-momo-6-pcs",
    "name": "Veg Fry Momo (6 pcs)",
    "categoryId": "veg-momos",
    "categoryName": "Veg Momos",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "veg-momos-pan-fry-momo-6-pcs",
    "name": "Pan Fry Momo (6 pcs)",
    "categoryId": "veg-momos",
    "categoryName": "Veg Momos",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "veg-momos-spicy-momo-fry-6-pcs",
    "name": "Spicy Momo Fry (6 pcs)",
    "categoryId": "veg-momos",
    "categoryName": "Veg Momos",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "veg-momos-extra-mayonnaise",
    "name": "Extra Mayonnaise",
    "categoryId": "veg-momos",
    "categoryName": "Veg Momos",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "veg-lollipop-veg-lollipop-8-pcs",
    "name": "Veg Lollipop (8 pcs)",
    "categoryId": "veg-lollipop",
    "categoryName": "Veg Lollipop",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "veg-lollipop-cheese-potato-lollipop-8-pcs",
    "name": "Cheese Potato Lollipop (8 pcs)",
    "categoryId": "veg-lollipop",
    "categoryName": "Veg Lollipop",
    "prices": [
      250
    ],
    "available": true
  },
  {
    "id": "veg-lollipop-paneer-lollipop-8-pcs",
    "name": "Paneer Lollipop (8 pcs)",
    "categoryId": "veg-lollipop",
    "categoryName": "Veg Lollipop",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "pizza-veg-pizza",
    "name": "Veg Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "pizza-cheese-pizza",
    "name": "Cheese Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      190
    ],
    "available": true
  },
  {
    "id": "pizza-veg-cheese-pizza",
    "name": "Veg Cheese Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-paneer-capsicum-pizza",
    "name": "Paneer Capsicum Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "pizza-tomato-capsicum-pizza",
    "name": "Tomato Capsicum Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-veg-mix-pizza",
    "name": "Veg Mix Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "pizza-baby-corn-pizza",
    "name": "Baby Corn Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "pizza-onion-pizza",
    "name": "Onion Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-onion-paneer-pizza",
    "name": "Onion Paneer Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "pizza-onion-capsicum-pizza",
    "name": "Onion Capsicum Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-spicy-mix-pizza",
    "name": "Spicy Mix Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      260
    ],
    "available": true
  },
  {
    "id": "pizza-margherita-pizza",
    "name": "Margherita Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-italian-pizza",
    "name": "Italian Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "pizza-bbq-paneer-tikka-pizza",
    "name": "BBQ Paneer Tikka Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "pizza-mushroom-pizza",
    "name": "Mushroom Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      230
    ],
    "available": true
  },
  {
    "id": "pizza-cheese-corn-pizza",
    "name": "Cheese Corn Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "pizza-paneer-pizza",
    "name": "Paneer Pizza",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      220
    ],
    "available": true
  },
  {
    "id": "pizza-extra-cheese",
    "name": "Extra Cheese",
    "categoryId": "pizza",
    "categoryName": "Pizza",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "shakes-cold-coffee",
    "name": "Cold Coffee",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      90
    ],
    "available": true
  },
  {
    "id": "shakes-cold-coffee-with-ice-cream",
    "name": "Cold Coffee with Ice Cream",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      110
    ],
    "available": true
  },
  {
    "id": "shakes-vanilla-shake",
    "name": "Vanilla Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "shakes-chocolate-shake",
    "name": "Chocolate Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "shakes-pista-shake",
    "name": "Pista Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "shakes-strawberry-shake",
    "name": "Strawberry Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "shakes-butter-scotch-shake",
    "name": "Butter Scotch Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "shakes-kesar-pista-shake",
    "name": "Kesar Pista Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "shakes-oreo-shake",
    "name": "Oreo Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "shakes-kit-kat-shake",
    "name": "Kit Kat Shake",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "shakes-extra-ice-cream",
    "name": "Extra Ice Cream",
    "categoryId": "shakes",
    "categoryName": "Shakes",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-pav-bhaji-2-pcs",
    "name": "Pav Bhaji (2 pcs)",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-extra-pav-1-pc",
    "name": "Extra Pav (1 pc)",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-extra-bhaji",
    "name": "Extra Bhaji",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-veg-burger",
    "name": "Veg Burger",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-veg-cheese-burger",
    "name": "Veg Cheese Burger",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-plain-sandwich-without-grill",
    "name": "Plain Sandwich Without Grill",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-veg-sandwich-grill",
    "name": "Veg Sandwich Grill",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-veg-cheese-sandwich-grill",
    "name": "Veg Cheese Sandwich Grill",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-veg-club-sandwich",
    "name": "Veg Club Sandwich",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-masala-sandwich",
    "name": "Masala Sandwich",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-paneer-sandwich-grill",
    "name": "Paneer Sandwich Grill",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-cheese-corn-sandwich-grill",
    "name": "Cheese Corn Sandwich Grill",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-mexican-burger",
    "name": "Mexican Burger",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-mexican-sandwich-grill",
    "name": "Mexican Sandwich (Grill)",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-aloo-petish-sandwich",
    "name": "Aloo Petish Sandwich",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "sandwiches-and-burgers-extra-cheese",
    "name": "Extra Cheese",
    "categoryId": "sandwiches-and-burgers",
    "categoryName": "Sandwiches & Burgers",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "beverages-tea-special",
    "name": "Tea Special",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "beverages-black-tea",
    "name": "Black Tea",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "beverages-lemon-tea",
    "name": "Lemon Tea",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "beverages-coffee",
    "name": "Coffee",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      40
    ],
    "available": true
  },
  {
    "id": "beverages-black-coffee",
    "name": "Black Coffee",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "beverages-butter-bread",
    "name": "Butter Bread",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      45
    ],
    "available": true
  },
  {
    "id": "beverages-garlic-bread",
    "name": "Garlic Bread",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "beverages-butter-milk",
    "name": "Butter Milk",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "beverages-jal-jeera",
    "name": "Jal Jeera",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      45
    ],
    "available": true
  },
  {
    "id": "beverages-sweet-lassi",
    "name": "Sweet Lassi",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      70
    ],
    "available": true
  },
  {
    "id": "beverages-dahi-with-sugar",
    "name": "Dahi with Sugar",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      90,
      50
    ],
    "portionLabels": [
      "Full",
      "Half"
    ],
    "available": true
  },
  {
    "id": "beverages-masala-cold-drink",
    "name": "Masala Cold Drink",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "beverages-masala-soda",
    "name": "Masala Soda",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      60
    ],
    "available": true
  },
  {
    "id": "beverages-virgin-mojito",
    "name": "Virgin Mojito",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "beverages-pina-colada",
    "name": "Pina Colada",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "beverages-lemon-soda",
    "name": "Lemon Soda",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      50
    ],
    "available": true
  },
  {
    "id": "beverages-lemon-water",
    "name": "Lemon Water",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "beverages-hot-chocolate",
    "name": "Hot Chocolate",
    "categoryId": "beverages",
    "categoryName": "Beverages",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "snacks-finger-chips",
    "name": "Finger Chips",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "snacks-paneer-finger-chips",
    "name": "Paneer Finger Chips",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "snacks-peri-peri-finger-chips",
    "name": "Peri Peri Finger Chips",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      170
    ],
    "available": true
  },
  {
    "id": "snacks-potato-wedges",
    "name": "Potato Wedges",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "snacks-veg-cutlets-2-pcs",
    "name": "Veg Cutlets (2 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "snacks-paneer-cutlets-2-pcs",
    "name": "Paneer Cutlets (2 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "snacks-veg-pakoda-8-pcs",
    "name": "Veg Pakoda (8 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      140
    ],
    "available": true
  },
  {
    "id": "snacks-paneer-pakoda-8-pcs",
    "name": "Paneer Pakoda (8 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "snacks-onion-pakoda-8-pcs",
    "name": "Onion Pakoda (8 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      150
    ],
    "available": true
  },
  {
    "id": "snacks-chheeta-bhajiya-pakoda",
    "name": "Chheeta (Bhajiya) Pakoda",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      160
    ],
    "available": true
  },
  {
    "id": "snacks-paneer-balls-8-pcs",
    "name": "Paneer Balls (8 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      180
    ],
    "available": true
  },
  {
    "id": "snacks-cheese-balls-8-pcs",
    "name": "Cheese Balls (8 pcs)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      200
    ],
    "available": true
  },
  {
    "id": "snacks-chhole-bhature",
    "name": "Chhole Bhature",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "snacks-extra-bhature-1-pc",
    "name": "Extra Bhature (1 pc)",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      40
    ],
    "available": true
  },
  {
    "id": "snacks-extra-chhole",
    "name": "Extra Chhole",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      40
    ],
    "available": true
  },
  {
    "id": "snacks-green-extra-chatni",
    "name": "Green Extra Chatni",
    "categoryId": "snacks",
    "categoryName": "Snacks",
    "prices": [
      30
    ],
    "available": true
  },
  {
    "id": "soups-veg-soup",
    "name": "Veg Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      80
    ],
    "available": true
  },
  {
    "id": "soups-sangwari-soup",
    "name": "Sangwari Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "soups-tomato-soup",
    "name": "Tomato Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "soups-veg-hot-sour-soup",
    "name": "Veg Hot & Sour Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "soups-veg-sweet-corn-soup",
    "name": "Veg Sweet Corn Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      100
    ],
    "available": true
  },
  {
    "id": "soups-mushroom-soup",
    "name": "Mushroom Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-lemon-coriander-soup",
    "name": "Lemon Coriander Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-tomato-dhaniya-shorba",
    "name": "Tomato Dhaniya Shorba",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-tomato-adrak-shorba",
    "name": "Tomato Adrak Shorba",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-veg-manchow-soup",
    "name": "Veg Manchow Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-veg-mushroom-hot-sour-soup",
    "name": "Veg Mushroom Hot & Sour Soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      120
    ],
    "available": true
  },
  {
    "id": "soups-extra-chow",
    "name": "Extra Chow",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "soups-extra-charge-for-half-soup",
    "name": "Extra charge for half soup",
    "categoryId": "soups",
    "categoryName": "Soups",
    "prices": [
      20
    ],
    "available": true
  },
  {
    "id": "desserts-and-sweets-gulab-jamun-2-pcs",
    "name": "Gulab Jamun (2 pcs)",
    "categoryId": "desserts-and-sweets",
    "categoryName": "Desserts & Sweets",
    "prices": [
      60
    ],
    "description": "Warm melt-in-mouth khoya dumplings soaked in fragrant cardamom-rose sugar syrup, garnished with pistachio.",
    "available": true,
    "popular": true
  },
  {
    "id": "desserts-and-sweets-kesar-rasmalai-2-pcs",
    "name": "Kesar Rasmalai (2 pcs)",
    "categoryId": "desserts-and-sweets",
    "categoryName": "Desserts & Sweets",
    "prices": [
      90
    ],
    "description": "Delicate cottage cheese medallions steeped in chilled saffron milk with almond and rose petals.",
    "available": true,
    "popular": true
  },
  {
    "id": "desserts-and-sweets-moong-dal-halwa",
    "name": "Warm Moong Dal Halwa",
    "categoryId": "desserts-and-sweets",
    "categoryName": "Desserts & Sweets",
    "prices": [
      110
    ],
    "description": "Slow-roasted lentil pudding in pure desi ghee finished with cashews and green cardamom.",
    "available": true
  },
  {
    "id": "desserts-and-sweets-malai-kulfi",
    "name": "Saffron Malai Kulfi",
    "categoryId": "desserts-and-sweets",
    "categoryName": "Desserts & Sweets",
    "prices": [
      70
    ],
    "description": "Traditional slow-simmered thickened milk kulfi infused with saffron strands and pistachios.",
    "available": true
  }
];

export const INITIAL_TABLES: TableInfo[] = [
  { id: "T1", number: 1, label: "Table 1", capacity: 4, zone: "Main Hall", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T2", number: 2, label: "Table 2", capacity: 4, zone: "Main Hall", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T3", number: 3, label: "Table 3", capacity: 2, zone: "Main Hall", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T4", number: 4, label: "Table 4", capacity: 6, zone: "Family Lounge", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T5", number: 5, label: "Table 5", capacity: 6, zone: "Family Lounge", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T6", number: 6, label: "Table 6", capacity: 4, zone: "Family Lounge", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T7", number: 7, label: "Table 7", capacity: 4, zone: "Window Side", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T8", number: 8, label: "Table 8", capacity: 8, zone: "Celebration Corner", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T9", number: 9, label: "Table 9", capacity: 2, zone: "Garden Patio", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() },
  { id: "T10", number: 10, label: "Table 10", capacity: 4, zone: "Garden Patio", status: "available", activeOrderIds: [], updatedAt: new Date().toISOString() }
];
