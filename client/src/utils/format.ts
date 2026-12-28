import dayjs from 'dayjs';
import type { LocalizedText } from '../types';

export const formatCurrency = (amount: number, lang = 'en'): string => {
  const num = Number(amount || 0);
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
};

export const formatDate = (date?: string | Date, withTime = false): string => {
  if (!date) return '—';
  return dayjs(date).format(withTime ? 'DD MMM YYYY, hh:mm A' : 'DD MMM YYYY');
};

export const getLocalized = (text?: LocalizedText | string, lang = 'en'): string => {
  if (!text) return '';
  if (typeof text === 'string') return text;
  return lang === 'ar' ? text.ar || text.en : text.en || text.ar;
};

export const getWhatsAppUrl = (phone: string, message?: string): string => {
  const digits = phone.replace(/\D/g, '');
  const egyptNumber = digits.startsWith('0') ? `20${digits.slice(1)}` : digits;
  const base = `https://wa.me/${egyptNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
};
