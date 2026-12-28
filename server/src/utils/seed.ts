import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { AdminModel } from '../modules/auth/model.js';
import { CategoryModel } from '../modules/categories/model.js';
import { OfferModel } from '../modules/offers/model.js';
import { ProductModel } from '../modules/products/model.js';
import { SettingsModel } from '../modules/settings/model.js';

const categoriesData = [
  {
    slug: 'donuts-jumbo',
    name: { en: 'Donuts Jumbo', ar: 'دونتس جامبو' },
    description: {
      en: 'Soft, fluffy jumbo donuts dipped in rich premium toppings.',
      ar: 'دونتس جامبو هشة وطرية مغطاة بألذ الصوصات.',
    },
    displayOrder: 1,
    isSeasonal: false,
  },
  {
    slug: 'bomboloni-jumbo',
    name: { en: 'Bomboloni Jumbo', ar: 'بومبولوني جامبو' },
    description: {
      en: 'Generously filled Italian-style jumbo bomboloni with optional extra external filling.',
      ar: 'بومبولوني جامبو محشوة بكرم مع إمكانية إضافة حشوة وتزيين خارجي إضافي.',
    },
    displayOrder: 2,
    isSeasonal: false,
  },
  {
    slug: 'cinabon',
    name: { en: 'Cinabon', ar: 'سينابون' },
    description: {
      en: 'Warm jumbo cinnamon rolls topped with signature sauces.',
      ar: 'رولات سينابون جامبو طازجة مغطاة بأشهر الصوصات.',
    },
    displayOrder: 3,
    isSeasonal: false,
  },
  {
    slug: 'mini-boxes',
    name: { en: 'Mini Boxes', ar: 'ميني بوكس' },
    description: {
      en: 'Curated assortment boxes perfect for sharing with family and friends.',
      ar: 'بوكسات مشكلة مثالية للمشاركة مع العائلة والأصدقاء.',
    },
    displayOrder: 4,
    isSeasonal: false,
  },
  {
    slug: 'new-year-offers-boxes',
    name: { en: 'New Year Offers — Boxes', ar: 'عروض رأس السنة — بوكسات' },
    description: {
      en: 'Seasonal New Year donut and bomboloni boxes with your choice of sauces.',
      ar: 'بوكسات موسمية لرأس السنة من الدونتس والبومبولوني مع اختيار الصوصات.',
    },
    displayOrder: 5,
    isSeasonal: true,
  },
  {
    slug: 'new-year-special-deals',
    name: { en: 'New Year Special Deals', ar: 'عروض رأس السنة المميزة' },
    description: {
      en: 'Limited-time New Year combo deals including celebration cakes and treats.',
      ar: 'باقات عروض رأس السنة محدودة المدة وتشمل تورت وحلويات متنوعة.',
    },
    displayOrder: 6,
    isSeasonal: true,
  },
  {
    slug: 'cookies',
    name: { en: 'Cookies', ar: 'كوكيز' },
    description: {
      en: 'Freshly baked soft-centered cookies in classic and filled flavors.',
      ar: 'كوكيز مخبوزة طازجة بنكهات كلاسيكية ومحشوة.',
    },
    displayOrder: 7,
    isSeasonal: false,
  },
  {
    slug: 'cookie-casserole',
    name: { en: 'Cookie Casserole', ar: 'طاجن كوكيز' },
    description: {
      en: 'Warm gooey cookie casseroles available for one or two servings.',
      ar: 'طواجن كوكيز دافئة وغنية متوفرة لفرد واحد أو فردين.',
    },
    displayOrder: 8,
    isSeasonal: false,
  },
  {
    slug: 'custom-cakes',
    name: { en: 'Custom Cakes', ar: 'تورت حسب الطلب' },
    description: {
      en: 'Custom-designed cakes for birthdays, engagements, weddings, and special occasions. Final price quoted by the owner.',
      ar: 'تورت مصممة حسب الطلب لأعياد الميلاد والخطوبة والزفاف والمناسبات الخاصة. يتم تحديد السعر النهائي بعد المراجعة.',
    },
    displayOrder: 9,
    isSeasonal: false,
  },
  {
    slug: 'brownies-boxes',
    name: { en: 'Brownies Boxes', ar: 'بوكسات براونيز' },
    description: {
      en: 'Fudgy brownies boxes — each box includes one sauce container of your choice.',
      ar: 'بوكسات براونيز غنية — كل بوكس يشمل علبة صوص واحدة من اختيارك.',
    },
    displayOrder: 10,
    isSeasonal: false,
  },
];

const bomboloniExtraOption = [
  {
    id: 'extra-filling-dressing',
    name: { en: 'Extra External Filling & Dressing', ar: 'حشوة وتزيين خارجي إضافي' },
    type: 'multiple' as const,
    required: false,
    isActive: true,
    displayOrder: 1,
    choices: [
      {
        id: 'extra-external-filling',
        name: { en: 'Extra external filling and dressing', ar: 'حشوة وتزيين خارجي إضافي' },
        priceDelta: 10,
        isActive: true,
        displayOrder: 1,
      },
    ],
  },
];

const newYearSauceOption = [
  {
    id: 'sauce-choice',
    name: { en: 'Sauce Choice', ar: 'اختيار الصوص' },
    type: 'multiple' as const,
    required: false,
    isActive: true,
    displayOrder: 1,
    choices: [
      { id: 'strawberry', name: { en: 'Strawberry', ar: 'فراولة' }, priceDelta: 0, isActive: true, displayOrder: 1 },
      { id: 'pistachio', name: { en: 'Pistachio', ar: 'بستاشيو' }, priceDelta: 0, isActive: true, displayOrder: 2 },
      { id: 'nutella', name: { en: 'Nutella', ar: 'نوتيلا' }, priceDelta: 0, isActive: true, displayOrder: 3 },
      { id: 'chocolate', name: { en: 'Chocolate', ar: 'شوكولاتة' }, priceDelta: 0, isActive: true, displayOrder: 4 },
      {
        id: 'caramel',
        name: { en: 'Caramel (Pending Confirmation)', ar: 'كراميل (بانتظار التأكيد)' },
        priceDelta: 0,
        isActive: false,
        displayOrder: 5,
        needsConfirmation: true,
      },
    ],
  },
];

const browniesSauceOption = [
  {
    id: 'brownies-sauce',
    name: { en: 'Included Sauce Container (Required)', ar: 'علبة الصوص المشمولة (مطلوب)' },
    type: 'single' as const,
    required: true,
    isActive: true,
    displayOrder: 1,
    choices: [
      { id: 'chocolate', name: { en: 'Chocolate', ar: 'شوكولاتة' }, priceDelta: 0, isActive: true, displayOrder: 1 },
      { id: 'caramel', name: { en: 'Caramel', ar: 'كراميل' }, priceDelta: 0, isActive: true, displayOrder: 2 },
      { id: 'white-chocolate', name: { en: 'White Chocolate', ar: 'شوكولاتة بيضاء' }, priceDelta: 0, isActive: true, displayOrder: 3 },
      { id: 'nutella', name: { en: 'Nutella', ar: 'نوتيلا' }, priceDelta: 0, isActive: true, displayOrder: 4 },
    ],
  },
];

interface SeedProduct {
  slug: string;
  categorySlug: string;
  name: { en: string; ar: string };
  shortDescription?: { en: string; ar: string };
  description?: { en: string; ar: string };
  price: number;
  pricingType?: 'fixed' | 'custom_quote';
  optionGroups?: typeof bomboloniExtraOption | typeof newYearSauceOption | typeof browniesSauceOption;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isSeasonal?: boolean;
  needsConfirmation?: boolean;
  confirmationNote?: string;
  displayOrder: number;
}

const productsData: SeedProduct[] = [
  // Category 1: Donuts Jumbo
  { slug: 'jumbo-nutella-donut', categorySlug: 'donuts-jumbo', name: { en: 'Jumbo Nutella Donut', ar: 'دونتس جامبو نوتيلا' }, price: 35, isFeatured: true, isBestSeller: true, displayOrder: 1 },
  { slug: 'jumbo-lotus-donut', categorySlug: 'donuts-jumbo', name: { en: 'Jumbo Lotus Donut', ar: 'دونتس جامبو لوتس' }, price: 35, isBestSeller: true, displayOrder: 2 },
  { slug: 'jumbo-white-chocolate-donut', categorySlug: 'donuts-jumbo', name: { en: 'Jumbo White Chocolate Donut', ar: 'دونتس جامبو شوكولاتة بيضاء' }, price: 40, displayOrder: 3 },
  { slug: 'jumbo-kinder-donut', categorySlug: 'donuts-jumbo', name: { en: 'Jumbo Kinder Donut', ar: 'دونتس جامبو كيندر' }, price: 45, isFeatured: true, displayOrder: 4 },
  { slug: 'jumbo-pistachio-donut', categorySlug: 'donuts-jumbo', name: { en: 'Jumbo Pistachio Donut', ar: 'دونتس جامبو بستاشيو' }, price: 50, isFeatured: true, isBestSeller: true, displayOrder: 5 },

  // Category 2: Bomboloni Jumbo
  { slug: 'jumbo-nutella-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo Nutella Bomboloni', ar: 'بومبولوني جامبو نوتيلا' }, price: 40, optionGroups: bomboloniExtraOption, isBestSeller: true, displayOrder: 1 },
  { slug: 'jumbo-lotus-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo Lotus Bomboloni', ar: 'بومبولوني جامبو لوتس' }, price: 40, optionGroups: bomboloniExtraOption, displayOrder: 2 },
  { slug: 'jumbo-white-chocolate-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo White Chocolate Bomboloni', ar: 'بومبولوني جامبو شوكولاتة بيضاء' }, price: 45, optionGroups: bomboloniExtraOption, displayOrder: 3 },
  { slug: 'jumbo-pastry-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo Pastry Bomboloni', ar: 'بومبولوني جامبو باستري' }, price: 50, optionGroups: bomboloniExtraOption, displayOrder: 4 },
  { slug: 'jumbo-kinder-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo Kinder Bomboloni', ar: 'بومبولوني جامبو كيندر' }, price: 55, optionGroups: bomboloniExtraOption, isFeatured: true, displayOrder: 5 },
  { slug: 'jumbo-pistachio-bomboloni', categorySlug: 'bomboloni-jumbo', name: { en: 'Jumbo Pistachio Bomboloni', ar: 'بومبولوني جامبو بستاشيو' }, price: 55, optionGroups: bomboloniExtraOption, isFeatured: true, isBestSeller: true, displayOrder: 6 },

  // Category 3: Cinabon
  { slug: 'jumbo-nutella-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Nutella Cinnamon Roll', ar: 'سينابون جامبو نوتيلا' }, price: 60, isBestSeller: true, displayOrder: 1 },
  { slug: 'jumbo-lotus-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Lotus Cinnamon Roll', ar: 'سينابون جامبو لوتس' }, price: 60, displayOrder: 2 },
  { slug: 'jumbo-caramel-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Caramel Cinnamon Roll', ar: 'سينابون جامبو كراميل' }, price: 65, displayOrder: 3 },
  { slug: 'jumbo-white-chocolate-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo White Chocolate Cinnamon Roll', ar: 'سينابون جامبو شوكولاتة بيضاء' }, price: 70, displayOrder: 4 },
  { slug: 'jumbo-mixed-sauces-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Mixed Sauces Cinnamon Roll', ar: 'سينابون جامبو مكس صوصات' }, price: 70, isFeatured: true, displayOrder: 5 },
  { slug: 'jumbo-kinder-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Kinder Cinnamon Roll', ar: 'سينابون جامبو كيندر' }, price: 70, displayOrder: 6 },
  { slug: 'jumbo-pistachio-cinnamon-roll', categorySlug: 'cinabon', name: { en: 'Jumbo Pistachio Cinnamon Roll', ar: 'سينابون جامبو بستاشيو' }, price: 75, isFeatured: true, displayOrder: 7 },

  // Category 4: Mini Boxes
  { slug: 'box-3-donuts-3-bomboloni', categorySlug: 'mini-boxes', name: { en: 'Box of 3 Donuts + 3 Bomboloni', ar: 'بوكس 3 دونتس + 3 بومبولوني' }, price: 200, isFeatured: true, isBestSeller: true, displayOrder: 1 },
  { slug: 'box-4-donuts-4-bomboloni', categorySlug: 'mini-boxes', name: { en: 'Box of 4 Donuts + 4 Bomboloni', ar: 'بوكس 4 دونتس + 4 بومبولوني' }, price: 280, displayOrder: 2 },
  { slug: 'box-12-donuts', categorySlug: 'mini-boxes', name: { en: 'Box of 12 Donuts', ar: 'بوكس 12 دونتس' }, price: 330, displayOrder: 3 },
  { slug: 'box-12-bomboloni', categorySlug: 'mini-boxes', name: { en: 'Box of 12 Bomboloni', ar: 'بوكس 12 بومبولوني' }, price: 400, displayOrder: 4 },
  { slug: 'cinnamon-roll-box-2-pieces', categorySlug: 'mini-boxes', name: { en: 'Cinnamon Roll Box - 2 Pieces', ar: 'بوكس سينابون - قطعتين' }, price: 120, displayOrder: 5 },
  { slug: 'family-cinnamon-roll-box-4-pieces', categorySlug: 'mini-boxes', name: { en: 'Family Cinnamon Roll Box - 4 Pieces', ar: 'بوكس سينابون عائلي - 4 قطع' }, price: 250, isFeatured: true, displayOrder: 6 },

  // Category 5: New Year Offers — Boxes
  { slug: 'ny-donuts-box-3', categorySlug: 'new-year-offers-boxes', name: { en: 'Donuts Box - 3 Pieces', ar: 'بوكس دونتس - 3 قطع' }, price: 100, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 1 },
  { slug: 'ny-donuts-box-6', categorySlug: 'new-year-offers-boxes', name: { en: 'Donuts Box - 6 Pieces', ar: 'بوكس دونتس - 6 قطع' }, price: 150, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 2 },
  { slug: 'ny-donuts-box-8', categorySlug: 'new-year-offers-boxes', name: { en: 'Donuts Box - 8 Pieces', ar: 'بوكس دونتس - 8 قطع' }, price: 180, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 3 },
  { slug: 'ny-bomboloni-box-3', categorySlug: 'new-year-offers-boxes', name: { en: 'Bomboloni Box - 3 Pieces', ar: 'بوكس بومبولوني - 3 قطع' }, price: 120, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 4 },
  { slug: 'ny-bomboloni-box-6', categorySlug: 'new-year-offers-boxes', name: { en: 'Bomboloni Box - 6 Pieces', ar: 'بوكس بومبولوني - 6 قطع' }, price: 170, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 5 },
  { slug: 'ny-bomboloni-box-8', categorySlug: 'new-year-offers-boxes', name: { en: 'Bomboloni Box - 8 Pieces', ar: 'بوكس بومبولوني - 8 قطع' }, price: 220, optionGroups: newYearSauceOption, isSeasonal: true, displayOrder: 6 },

  // Category 6: New Year Special Deals
  {
    slug: 'new-year-offer-1',
    categorySlug: 'new-year-special-deals',
    name: { en: 'Offer 1', ar: 'العرض 1' },
    shortDescription: {
      en: 'Cake serving 4–6 people, 3 Donuts, 3 Bomboloni, Nutella Cookie Casserole.',
      ar: 'تورتة تكفي 4–6 أفراد، 3 دونتس، 3 بومبولوني، طاجن كوكيز نوتيلا.',
    },
    description: {
      en: 'New Year Special Deal 1: Cake serving 4–6 people + 3 Donuts + 3 Bomboloni + Nutella Cookie Casserole.',
      ar: 'عرض رأس السنة الأول: تورتة تكفي 4–6 أفراد + 3 دونتس + 3 بومبولوني + طاجن كوكيز نوتيلا.',
    },
    price: 400,
    isSeasonal: true,
    isFeatured: true,
    displayOrder: 1,
  },
  {
    slug: 'new-year-offer-2',
    categorySlug: 'new-year-special-deals',
    name: { en: 'Offer 2', ar: 'العرض 2' },
    shortDescription: {
      en: 'Cake serving 4–6 people, 3 Donuts, 3 Bomboloni, One Nutella Cinnamon Roll.',
      ar: 'تورتة تكفي 4–6 أفراد، 3 دونتس، 3 بومبولوني، قطعة سينابون نوتيلا.',
    },
    description: {
      en: 'New Year Special Deal 2: Cake serving 4–6 people + 3 Donuts + 3 Bomboloni + One Nutella Cinnamon Roll.',
      ar: 'عرض رأس السنة الثاني: تورتة تكفي 4–6 أفراد + 3 دونتس + 3 بومبولوني + قطعة سينابون نوتيلا.',
    },
    price: 400,
    isSeasonal: true,
    isFeatured: true,
    displayOrder: 2,
  },
  {
    slug: 'new-year-offer-3',
    categorySlug: 'new-year-special-deals',
    name: { en: 'Offer 3', ar: 'العرض 3' },
    shortDescription: {
      en: 'Cake serving 4–6 people, Dipsabto Cup (pending name confirmation), 3 Donuts.',
      ar: 'تورتة تكفي 4–6 أفراد، كوب Dipsabto (بانتظار تأكيد الاسم)، 3 دونتس.',
    },
    description: {
      en: 'New Year Special Deal 3: Cake serving 4–6 people + Dipsabto Cup (name needs final confirmation) + 3 Donuts.',
      ar: 'عرض رأس السنة الثالث: تورتة تكفي 4–6 أفراد + كوب Dipsabto (يحتاج تأكيد الاسم النهائي) + 3 دونتس.',
    },
    price: 300,
    isSeasonal: true,
    needsConfirmation: true,
    confirmationNote: 'Item name "Dipsabto Cup" requires final confirmation from the business owner.',
    displayOrder: 3,
  },

  // Category 7: Cookies
  { slug: 'classic-cookie', categorySlug: 'cookies', name: { en: 'Classic Cookie', ar: 'كوكيز كلاسيك' }, price: 35, displayOrder: 1 },
  { slug: 'nutella-cookie', categorySlug: 'cookies', name: { en: 'Nutella Cookie', ar: 'كوكيز نوتيلا' }, price: 40, isBestSeller: true, displayOrder: 2 },
  { slug: 'lotus-cookie', categorySlug: 'cookies', name: { en: 'Lotus Cookie', ar: 'كوكيز لوتس' }, price: 45, displayOrder: 3 },
  { slug: 'white-chocolate-cookie', categorySlug: 'cookies', name: { en: 'White Chocolate Cookie', ar: 'كوكيز شوكولاتة بيضاء' }, price: 45, displayOrder: 4 },
  { slug: 'kinder-cookie', categorySlug: 'cookies', name: { en: 'Kinder Cookie', ar: 'كوكيز كيندر' }, price: 50, displayOrder: 5 },
  { slug: 'pistachio-cookie', categorySlug: 'cookies', name: { en: 'Pistachio Cookie', ar: 'كوكيز بستاشيو' }, price: 55, isFeatured: true, displayOrder: 6 },

  // Category 8: Cookie Casserole (Single Serving & Two Servings)
  { slug: 'nutella-casserole-single', categorySlug: 'cookie-casserole', name: { en: 'Nutella Casserole (Single Serving)', ar: 'طاجن كوكيز نوتيلا (فرد واحد)' }, price: 65, isBestSeller: true, displayOrder: 1 },
  { slug: 'lotus-casserole-single', categorySlug: 'cookie-casserole', name: { en: 'Lotus Casserole (Single Serving)', ar: 'طاجن كوكيز لوتس (فرد واحد)' }, price: 70, displayOrder: 2 },
  { slug: 'kinder-casserole-single', categorySlug: 'cookie-casserole', name: { en: 'Kinder Casserole (Single Serving)', ar: 'طاجن كوكيز كيندر (فرد واحد)' }, price: 75, displayOrder: 3 },
  { slug: 'nutella-casserole-two-servings', categorySlug: 'cookie-casserole', name: { en: 'Nutella Casserole (Two Servings)', ar: 'طاجن كوكيز نوتيلا (فردين)' }, price: 155, displayOrder: 4 },
  { slug: 'lotus-casserole-two-servings', categorySlug: 'cookie-casserole', name: { en: 'Lotus Casserole (Two Servings)', ar: 'طاجن كوكيز لوتس (فردين)' }, price: 160, displayOrder: 5 },
  { slug: 'kinder-casserole-two-servings', categorySlug: 'cookie-casserole', name: { en: 'Kinder Casserole (Two Servings)', ar: 'طاجن كوكيز كيندر (فردين)' }, price: 165, displayOrder: 6 },

  // Category 9: Custom Cakes
  {
    slug: 'custom-cake-request',
    categorySlug: 'custom-cakes',
    name: { en: 'Custom Celebration Cake', ar: 'تورتة مناسبات حسب الطلب' },
    shortDescription: {
      en: 'Submit a quotation request for birthdays, engagements, weddings & special events.',
      ar: 'أرسل طلب تسعير لتورتة عيد ميلاد أو خطوبة أو زفاف أو مناسبة خاصة.',
    },
    price: 0,
    pricingType: 'custom_quote',
    isFeatured: true,
    needsConfirmation: true,
    confirmationNote: 'Cake sizes and serving estimates require final confirmation before publishing.',
    displayOrder: 1,
  },

  // Category 10: Brownies Boxes
  {
    slug: 'brownies-box-12-pieces',
    categorySlug: 'brownies-boxes',
    name: { en: 'Brownies Box - 12 Pieces', ar: 'بوكس براونيز - 12 قطعة' },
    shortDescription: {
      en: 'Includes one sauce container of your choice (required).',
      ar: 'يشمل علبة صوص واحدة من اختيارك (مطلوب).',
    },
    price: 120,
    optionGroups: browniesSauceOption,
    isFeatured: true,
    isBestSeller: true,
    displayOrder: 1,
  },
  {
    slug: 'brownies-box-24-pieces',
    categorySlug: 'brownies-boxes',
    name: { en: 'Brownies Box - 24 Pieces', ar: 'بوكس براونيز - 24 قطعة' },
    shortDescription: {
      en: 'Includes one sauce container of your choice (required).',
      ar: 'يشمل علبة صوص واحدة من اختيارك (مطلوب).',
    },
    price: 200,
    optionGroups: browniesSauceOption,
    displayOrder: 2,
  },
];

async function seed() {
  await connectDB();

  console.log('[Seed] Seeding admin account...');
  const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 12);
  await AdminModel.findOneAndUpdate(
    { email: env.SEED_ADMIN_EMAIL.toLowerCase() },
    {
      $setOnInsert: {
        name: env.SEED_ADMIN_NAME,
        email: env.SEED_ADMIN_EMAIL.toLowerCase(),
        passwordHash,
        role: 'owner',
        permissions: ['*'],
        isActive: true,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  console.log('[Seed] Seeding default settings...');
  await SettingsModel.findOneAndUpdate(
    { key: 'default' },
    {
      $set: {
        logoUrl: '/images/brand-character.jpg',
        characterUrl: '/images/brand-character.jpg',
      },
      $setOnInsert: { key: 'default' },
    },
    { upsert: true, returnDocument: "after" }
  );

  console.log('[Seed] Seeding categories...');
  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, returnDocument: "after" }
    );
    categoryMap.set(cat.slug, doc._id.toString());
  }

  console.log('[Seed] Seeding products...');
  for (const prod of productsData) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) continue;

    await ProductModel.findOneAndUpdate(
      { slug: prod.slug },
      {
        $setOnInsert: {
          slug: prod.slug,
          category: categoryId,
          name: prod.name,
          shortDescription: prod.shortDescription ?? { en: '', ar: '' },
          description: prod.description ?? prod.shortDescription ?? { en: '', ar: '' },
          price: prod.price,
          cost: 0,
          pricingType: prod.pricingType ?? 'fixed',
          optionGroups: prod.optionGroups ?? [],
          isAvailable: true,
          isFeatured: prod.isFeatured ?? false,
          isBestSeller: prod.isBestSeller ?? false,
          isSeasonal: prod.isSeasonal ?? false,
          isActive: true,
          needsConfirmation: prod.needsConfirmation ?? false,
          confirmationNote: prod.confirmationNote,
          displayOrder: prod.displayOrder,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  }

  console.log('[Seed] Seeding seasonal New Year offers...');
  const nyStart = new Date('2026-12-01T00:00:00.000Z');
  const nyEnd = new Date('2027-01-31T23:59:59.000Z');
  const nyCatIds = [categoryMap.get('new-year-offers-boxes'), categoryMap.get('new-year-special-deals')].filter(Boolean);

  await OfferModel.findOneAndUpdate(
    { code: 'NEWYEAR2027' },
    {
      $setOnInsert: {
        title: { en: 'New Year Special Offers & Boxes', ar: 'عروض وبوكسات رأس السنة' },
        description: {
          en: 'Celebrate New Year with SonSon special combo deals and assorted Donut & Bomboloni boxes.',
          ar: 'احتفل برأس السنة مع باقات وعروض صن صن الخاصة وبوكسات الدونتس والبومبولوني.',
        },
        code: 'NEWYEAR2027',
        type: 'seasonal',
        discountValue: 0,
        minOrderAmount: 0,
        applicableProducts: [],
        applicableCategories: nyCatIds,
        startDate: nyStart,
        endDate: nyEnd,
        isActive: true,
        allowStacking: false,
        displayOrder: 1,
      },
    },
    { upsert: true, returnDocument: "after"}
  );

  console.log(`[Seed] Complete! Admin email: ${env.SEED_ADMIN_EMAIL}`);
  await disconnectDB();
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
