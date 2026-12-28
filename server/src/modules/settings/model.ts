import mongoose, { Schema, type Document } from 'mongoose';

export interface IDeliveryArea {
  name: { en: string; ar: string };
  fee: number;
  isActive: boolean;
}

export interface ICustomCakeSize {
  size: string;
  servings: string;
  isActive: boolean;
  needsConfirmation: boolean;
}

export interface ISettings extends Document {
  key: string;
  businessName: { en: string; ar: string };
  description: { en: string; ar: string };
  logoUrl?: string;
  characterUrl?: string;
  phone: string;
  whatsapp: string;
  facebookName: string;
  facebookUrl?: string;
  pickupLocation: { en: string; ar: string };
  pickupInstructions: { en: string; ar: string };
  defaultLanguage: 'ar' | 'en';
  currency: 'EGP';
  delivery: {
    enabled: boolean;
    pickupEnabled: boolean;
    feePolicy: 'manual' | 'fixed' | 'area';
    fixedFee: number;
    defaultPackagingFee: number;
    areas: IDeliveryArea[];
    policyConfirmed: boolean;
  };
  payments: {
    cashEnabled: boolean;
    vodafoneCashEnabled: boolean;
    vodafoneCashNumber: string;
    vodafoneCashInstructions: { en: string; ar: string };
    instapayEnabled: boolean;
    instapayHandle: string;
    instapayInstructions: { en: string; ar: string };
  };
  orderAcceptance: {
    acceptingOrders: boolean;
    pausedMessage: { en: string; ar: string };
  };
  customCake: {
    fillings: Array<{ id: string; name: { en: string; ar: string }; isActive: boolean }>;
    occasions: Array<{ id: string; name: { en: string; ar: string }; isActive: boolean }>;
    sizes: ICustomCakeSize[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    businessName: {
      en: { type: String, default: 'SonSon Cake & Bakery' },
      ar: { type: String, default: 'صن صن كيك آند بيكري' },
    },
    description: {
      en: { type: String, default: 'Homemade cakes, jumbo donuts, bomboloni, cinnamon rolls & sweet boxes crafted with love in Egypt.' },
      ar: { type: String, default: 'تورت بيتي، دونتس جامبو، بومبولوني، سينابون وبوكسات حلويات محضرة بحب في مصر.' },
    },
    logoUrl: { type: String, default: '' },
    characterUrl: { type: String, default: '' },
    phone: { type: String, default: '01159757136' },
    whatsapp: { type: String, default: '01159757136' },
    facebookName: { type: String, default: 'Hasnaa badr' },
    facebookUrl: { type: String, default: '' },
    pickupLocation: {
      en: { type: String, default: '' }, // Configurable by admin — not invented
      ar: { type: String, default: '' },
    },
    pickupInstructions: {
      en: { type: String, default: 'Pickup location and exact time will be shared after your order is reviewed and confirmed.' },
      ar: { type: String, default: 'سيتم مشاركة عنوان الاستلام والموعد النهائي بعد مراجعة الطلب وتأكيده.' },
    },
    defaultLanguage: { type: String, enum: ['ar', 'en'], default: 'en' },
    currency: { type: String, enum: ['EGP'], default: 'EGP' },
    delivery: {
      enabled: { type: Boolean, default: true },
      pickupEnabled: { type: Boolean, default: true },
      feePolicy: { type: String, enum: ['manual', 'fixed', 'area'], default: 'manual' },
      fixedFee: { type: Number, default: 0, min: 0 },
      defaultPackagingFee: { type: Number, default: 0, min: 0 },
      policyConfirmed: { type: Boolean, default: false },
      areas: {
        type: [
          {
            name: { en: { type: String, required: true }, ar: { type: String, required: true } },
            fee: { type: Number, required: true, min: 0 },
            isActive: { type: Boolean, default: true },
          },
        ],
        default: [],
      },
    },
    payments: {
      cashEnabled: { type: Boolean, default: true },
      vodafoneCashEnabled: { type: Boolean, default: true },
      vodafoneCashNumber: { type: String, default: '01159757136' },
      vodafoneCashInstructions: {
        en: { type: String, default: 'Transfer the order amount to the Vodafone Cash number after confirmation, then enter the transfer reference. Payment is verified manually by the owner.' },
        ar: { type: String, default: 'حوّل قيمة الطلب إلى رقم فودافون كاش بعد التأكيد ثم أدخل رقم العملية. يتم التحقق من الدفع يدوياً.' },
      },
      instapayEnabled: { type: Boolean, default: true },
      instapayHandle: { type: String, default: '' },
      instapayInstructions: {
        en: { type: String, default: 'Transfer via InstaPay using the configured account details and share the reference. Payment is verified manually by the owner.' },
        ar: { type: String, default: 'حوّل عبر إنستاباي باستخدام البيانات الموضحة وأدخل رقم العملية. يتم التحقق من الدفع يدوياً.' },
      },
    },
    orderAcceptance: {
      acceptingOrders: { type: Boolean, default: true },
      pausedMessage: {
        en: { type: String, default: 'We are temporarily pausing new orders due to high demand. Please check back soon or message us on WhatsApp.' },
        ar: { type: String, default: 'نعتذر، تم إيقاف استقبال الطلبات الجديدة مؤقتاً بسبب ضغط الطلبات. يُرجى المحاولة لاحقاً أو التواصل معنا عبر واتساب.' },
      },
    },
    customCake: {
      fillings: {
        type: [
          {
            id: { type: String, required: true },
            name: { en: { type: String, required: true }, ar: { type: String, required: true } },
            isActive: { type: Boolean, default: true },
          },
        ],
        default: [
          { id: 'chocolate', name: { en: 'Chocolate', ar: 'شوكولاتة' }, isActive: true },
          { id: 'vanilla', name: { en: 'Vanilla Cream', ar: 'كريمة فانيليا' }, isActive: true },
          { id: 'nutella', name: { en: 'Nutella', ar: 'نوتيلا' }, isActive: true },
          { id: 'lotus', name: { en: 'Lotus', ar: 'لوتس' }, isActive: true },
          { id: 'strawberry', name: { en: 'Strawberry', ar: 'فراولة' }, isActive: true },
          { id: 'caramel', name: { en: 'Caramel', ar: 'كراميل' }, isActive: true },
        ],
      },
      occasions: {
        type: [
          {
            id: { type: String, required: true },
            name: { en: { type: String, required: true }, ar: { type: String, required: true } },
            isActive: { type: Boolean, default: true },
          },
        ],
        default: [
          { id: 'birthday', name: { en: 'Birthday', ar: 'عيد ميلاد' }, isActive: true },
          { id: 'engagement', name: { en: 'Engagement', ar: 'خطوبة' }, isActive: true },
          { id: 'kids', name: { en: "Children's Celebration", ar: 'حفل أطفال' }, isActive: true },
          { id: 'wedding', name: { en: 'Wedding', ar: 'زفاف' }, isActive: true },
          { id: 'other', name: { en: 'Other Special Occasion', ar: 'مناسبة خاصة أخرى' }, isActive: true },
        ],
      },
      sizes: {
        type: [
          {
            size: { type: String, required: true },
            servings: { type: String, required: true },
            isActive: { type: Boolean, default: true },
            needsConfirmation: { type: Boolean, default: true },
          },
        ],
        default: [
          { size: '14', servings: '6/6', isActive: true, needsConfirmation: true },
          { size: '16', servings: '6/6', isActive: true, needsConfirmation: true },
          { size: '18', servings: '10/8', isActive: true, needsConfirmation: true },
          { size: '20', servings: '12/10', isActive: true, needsConfirmation: true },
          { size: '22', servings: '15/12', isActive: true, needsConfirmation: true },
          { size: '24', servings: '17/15', isActive: true, needsConfirmation: true },
          { size: '25/25', servings: '28', isActive: true, needsConfirmation: true },
          { size: '26', servings: '18/20', isActive: true, needsConfirmation: true },
          { size: '28', servings: '20/25', isActive: true, needsConfirmation: true },
          { size: '30', servings: '25/30', isActive: true, needsConfirmation: true },
          { size: '30/30', servings: '30', isActive: true, needsConfirmation: true },
          { size: '40/30', servings: '35', isActive: true, needsConfirmation: true },
          { size: '40/60', servings: '50', isActive: true, needsConfirmation: true },
        ],
      },
    },
  },
  { timestamps: true }
);

export const SettingsModel = mongoose.model<ISettings>('Settings', settingsSchema);
