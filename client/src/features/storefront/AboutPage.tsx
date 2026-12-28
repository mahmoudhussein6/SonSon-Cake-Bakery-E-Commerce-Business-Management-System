import { CakeSlice, Heart, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush-100 text-blush-500">
          <CakeSlice className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brown-900">
          {t('about.title')}
        </h1>
        <p className="max-w-2xl mx-auto text-sm sm:text-base text-brown-600 leading-relaxed">
          {t('about.story')}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card className="space-y-2">
          <Heart className="h-6 w-6 text-blush-500" />
          <h2 className="text-lg font-bold text-brown-900">{t('about.qualityTitle')}</h2>
          <p className="text-sm text-brown-600 leading-relaxed">{t('about.qualityDesc')}</p>
        </Card>
        <Card className="space-y-2">
          <MessageCircle className="h-6 w-6 text-emerald-600" />
          <h2 className="text-lg font-bold text-brown-900">{t('about.contactTitle')}</h2>
          <p className="text-sm text-brown-600 leading-relaxed">{t('about.contactDesc')}</p>
        </Card>
      </div>
    </div>
  );
}
