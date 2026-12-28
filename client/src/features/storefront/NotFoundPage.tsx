import { ArrowLeft, CakeSlice, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/ui/Button';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-6 h-40 w-40 overflow-hidden rounded-full border-4 border-white bg-blush-50 shadow-[var(--shadow-soft)]">
        <img
          src="/images/brand-character.jpg"
          alt="SonSon Cake & Bakery"
          className="h-full w-full object-cover"
        />
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-bold text-blush-500">
        404
      </span>

      <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold text-brown-900">
        {t('notFound.title')}
      </h1>

      <p className="mt-2 max-w-md text-sm sm:text-base text-brown-600">
        {t('notFound.description')}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button size="lg">
            <Home className="h-4 w-4" />
            <span>{t('notFound.backHome')}</span>
          </Button>
        </Link>
        <Link to="/menu">
          <Button size="lg" variant="outline">
            <CakeSlice className="h-4 w-4 text-blush-500" />
            <span>{t('notFound.browseMenu')}</span>
          </Button>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => window.history.back()}
        className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brown-500 hover:text-brown-800 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
        <span>{t('common.back')}</span>
      </button>
    </div>
  );
}
