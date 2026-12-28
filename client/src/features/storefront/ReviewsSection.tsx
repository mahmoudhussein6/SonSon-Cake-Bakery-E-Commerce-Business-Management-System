import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { MessageSquareHeart, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Review } from '../../types';
import { formatDate, getLocalized } from '../../utils/format';

interface ReviewsResponse {
  items: Review[];
  totalCount: number;
  averageRating: number;
}

function StarRow({
  rating,
  size = 'sm',
  interactive = false,
  onSelect,
}: {
  rating: number;
  size?: 'sm' | 'lg';
  interactive?: boolean;
  onSelect?: (value: number) => void;
}) {
  const iconClass = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((value) => {
        const filled = value <= rating;
        if (interactive) {
          return (
            <button
              key={value}
              type="button"
              onClick={() => onSelect?.(value)}
              className="cursor-pointer transition-transform hover:scale-110"
              aria-label={`${value} stars`}
            >
              <Star
                className={`${iconClass} ${
                  filled ? 'fill-amber-400 text-amber-400' : 'text-beige-300'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={value}
            className={`${iconClass} ${
              filled ? 'fill-amber-400 text-amber-400' : 'text-beige-200'
            }`}
          />
        );
      })}
    </div>
  );
}

export function ReviewsSection({ productId }: { productId?: string }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [showForm, setShowForm] = useState(false);

  const { data } = useQuery({
    queryKey: ['reviews', productId || 'all'],
    queryFn: async () => {
      const qs = productId ? `?productId=${encodeURIComponent(productId)}` : '';
      return (await api.get<ApiResponse<ReviewsResponse>>(`/reviews${qs}`)).data.data;
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post('/reviews', {
        customerName: customerName.trim(),
        rating,
        comment: comment.trim(),
        productId,
      }),
    onSuccess: () => {
      toast.success(t('reviews.submitted'));
      setCustomerName('');
      setRating(5);
      setComment('');
      setShowForm(false);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const reviews = data?.items || [];
  const totalCount = data?.totalCount || 0;
  const averageRating = data?.averageRating || 0;

  return (
    <section className={productId ? 'mt-12 pt-10 border-t border-beige-200' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-brown-900">
            {t('reviews.title')}
          </h2>
          <p className="mt-1 text-sm text-brown-500">{t('reviews.subtitle')}</p>
          {totalCount > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1">
              <StarRow rating={Math.round(averageRating)} />
              <span className="text-sm font-bold text-brown-900">{averageRating.toFixed(1)}</span>
              <span className="text-xs text-brown-500">
                ({totalCount} {t('reviews.reviewsCount')})
              </span>
            </div>
          )}
        </div>

        <Button
          variant={showForm ? 'outline' : 'secondary'}
          onClick={() => setShowForm((v) => !v)}
        >
          <MessageSquareHeart className="h-4 w-4" />
          <span>{showForm ? t('common.cancel') : t('reviews.writeReview')}</span>
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8 border-blush-200 bg-blush-50/40">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('reviews.yourName')}
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-brown-800">
                  {t('reviews.yourRating')} <span className="text-blush-500">*</span>
                </label>
                <div className="flex h-[42px] items-center rounded-xl border border-beige-200 bg-white px-3.5">
                  <StarRow rating={rating} size="lg" interactive onSelect={setRating} />
                  <span className="ms-3 text-sm font-bold text-brown-700">{rating}/5</span>
                </div>
              </div>
            </div>

            <Textarea
              label={t('reviews.yourComment')}
              placeholder={t('reviews.commentPlaceholder')}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <div className="flex justify-end">
              <Button type="submit" loading={submitMutation.isPending}>
                {t('reviews.submit')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-beige-300 bg-beige-50/50 px-6 py-10 text-center text-sm text-brown-500">
          {t('reviews.noReviewsYet')}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <Card key={review._id} className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-brown-900">{review.customerName}</div>
                  {review.productName && !productId && (
                    <div className="text-xs text-blush-500 font-medium">
                      {getLocalized(review.productName, lang)}
                    </div>
                  )}
                </div>
                <StarRow rating={review.rating} />
              </div>
              {review.comment && (
                <p className="text-sm text-brown-600 leading-relaxed">{review.comment}</p>
              )}
              <div className="mt-auto pt-2 text-[11px] text-brown-400">
                {formatDate(review.createdAt)}
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
