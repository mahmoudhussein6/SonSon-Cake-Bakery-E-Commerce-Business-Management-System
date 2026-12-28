import { Globe, MapPin, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { useSettings } from '../../hooks/useSettings';
import { getLocalized, getWhatsAppUrl } from '../../utils/format';

export function ContactPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { data: settings } = useSettings();
  const whatsapp = settings?.whatsapp || '01159757136';
  const pickupLocation = getLocalized(settings?.pickupLocation, lang);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brown-900">
          {t('contact.title')}
        </h1>
        <p className="text-sm text-brown-600">{t('contact.subtitle')}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card className="space-y-2 text-center">
          <MessageCircle className="mx-auto h-7 w-7 text-emerald-600" />
          <h2 className="font-bold text-brown-900">{t('contact.whatsappLabel')}</h2>
          <a
            href={getWhatsAppUrl(whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-emerald-700 hover:underline block"
          >
            {whatsapp}
          </a>
        </Card>

        <Card className="space-y-2 text-center">
          <Globe className="mx-auto h-7 w-7 text-blue-600" />
          <h2 className="font-bold text-brown-900">{t('contact.facebookLabel')}</h2>
          {settings?.facebookUrl ? (
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-blue-700 hover:underline block"
            >
              {settings.facebookName}
            </a>
          ) : (
            <p className="text-sm text-brown-700">{settings?.facebookName || 'Hasnaa badr'}</p>
          )}
        </Card>

        <Card className="space-y-2 text-center">
          <MapPin className="mx-auto h-7 w-7 text-blush-500" />
          <h2 className="font-bold text-brown-900">{t('contact.pickupLabel')}</h2>
          <p className="text-sm text-brown-600">{pickupLocation || t('contact.pickupPending')}</p>
        </Card>
      </div>
    </div>
  );
}
