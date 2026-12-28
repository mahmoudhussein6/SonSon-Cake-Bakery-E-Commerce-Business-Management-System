import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const toggle = () => {
    i18n.changeLanguage(isAr ? 'en' : 'ar');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-beige-200 bg-white px-3 py-1.5 text-xs font-semibold text-brown-800 transition hover:bg-blush-50 hover:border-blush-200 cursor-pointer',
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-blush-500" />
      <span>{isAr ? 'EN' : 'عربي'}</span>
    </button>
  );
}
