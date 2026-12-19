export type ProductCategory =
  | 'فرش ماشینی'
  | 'فرش‌های لاکی و طرح‌های متنوع'
  | 'فرش‌های خارجی'
  | 'فرش سفارشی'
  | 'موکت'
  | 'کناره'
  | 'قالیچه'
  | 'تخت'
  | 'سرویس چوب'
  | 'مبلمان';

export interface CarpetReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Carpet {
  id: string;
  sku: string;
  titlePrefix: string;
  titleSuffix: string;
  category: ProductCategory;
  manufacturer: string;
  warranty: string;
  installmentEligible: boolean;
  dimensionsCm: string;
  areaSqm: number;
  priceToman: number;
  thicknessLabel: string;
  thicknessValue: string;
  materialLabel: string;
  materialValue: string;
  structureLabel: string;
  structureValue: string;
  densityOrGrade: string;
  rating: number;
  reviewCount: number;
  shortStory: string;
  fullProvenance: string;
  image: string;
  inStock: boolean;
  featuredInHero?: boolean;
  isCustomConfigurable?: boolean;
  reviews: CarpetReview[];
}

export interface CartItem {
  carpet: Carpet;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  email: string;
  address: string;
  paymentMethod: 'پرداخت نقدی و اینترنتی' | 'خرید اقساطی' | 'پرداخت در محل';
  installmentMonths?: number;
  items: {
    sku: string;
    title: string;
    dimensionsCm: string;
    quantity: number;
    priceToman: number;
  }[];
  totalToman: number;
}

export interface BrandAdvantage {
  title: string;
  description: string;
}
