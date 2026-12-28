import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, EyeOff, Star, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Card, EmptyState, Spinner } from '../../components/ui/Card';
import { api, getErrorMessage } from '../../lib/api';
import type { ApiResponse, Review } from '../../types';
import { formatDate, getLocalized } from '../../utils/format';

export function ReviewsAdminPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const qc = useQueryClient();

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await api.get<ApiResponse<Review[]>>('/reviews/admin/all')).data.data,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Review> }) =>
      api.patch(`/reviews/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] });
      qc.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] });
      qc.invalidateQueries({ queryKey: ['reviews'] });
      toast.success('Review deleted');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.reviews')}</h1>
        <p className="text-xs text-brown-500 mt-1">
          Approve customer feedback before it appears publicly on the storefront.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-10 w-10 text-amber-400" />}
          title={t('reviews.noReviewsYet')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review._id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-brown-900">{review.customerName}</div>
                  {review.productName && (
                    <div className="text-xs text-blush-500">
                      {getLocalized(review.productName, lang)}
                    </div>
                  )}
                  <div className="text-[11px] text-brown-400 mt-0.5">
                    {formatDate(review.createdAt, true)}
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((v) => (
                    <Star
                      key={v}
                      className={`h-4 w-4 ${
                        v <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-beige-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {review.comment && (
                <p className="text-sm text-brown-700 leading-relaxed">{review.comment}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige-100 pt-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      review.isApproved
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {review.isApproved ? t('reviews.approved') : t('reviews.pending')}
                  </span>
                  {review.isFeatured && (
                    <span className="rounded-full bg-blush-100 px-2.5 py-0.5 text-xs font-semibold text-blush-500">
                      {t('reviews.featured')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        id: review._id,
                        payload: { isApproved: !review.isApproved },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-beige-200 px-2.5 py-1 text-xs font-semibold text-brown-700 hover:bg-beige-50 cursor-pointer"
                  >
                    {review.isApproved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>{t('reviews.unapprove')}</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{t('reviews.approve')}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateMutation.mutate({
                        id: review._id,
                        payload: { isFeatured: !review.isFeatured },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-beige-200 px-2.5 py-1 text-xs font-semibold text-brown-700 hover:bg-blush-50 cursor-pointer"
                    title={review.isFeatured ? t('reviews.unfeature') : t('reviews.feature')}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        review.isFeatured ? 'fill-amber-400 text-amber-400' : 'text-brown-400'
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Delete this review?')) deleteMutation.mutate(review._id);
                    }}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
