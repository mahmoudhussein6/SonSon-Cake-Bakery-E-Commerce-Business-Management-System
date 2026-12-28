import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card, Spinner } from '../../components/ui/Card';
import { Select, Textarea } from '../../components/ui/FormControls';
import { Input } from '../../components/ui/Input';
import { useSettings } from '../../hooks/useSettings';
import { api, getErrorMessage } from '../../lib/api';

export function SettingsAdminPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: settings, isLoading } = useSettings();

  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [pausedEn, setPausedEn] = useState('');
  const [pausedAr, setPausedAr] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [facebookName, setFacebookName] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [pickupEn, setPickupEn] = useState('');
  const [pickupAr, setPickupAr] = useState('');
  const [feePolicy, setFeePolicy] = useState<'manual' | 'fixed' | 'area'>('manual');
  const [fixedFee, setFixedFee] = useState(0);
  const [vfNumber, setVfNumber] = useState('');
  const [instapayHandle, setInstapayHandle] = useState('');

  useEffect(() => {
    if (!settings) return;
    setAcceptingOrders(settings.orderAcceptance.acceptingOrders);
    setPausedEn(settings.orderAcceptance.pausedMessage.en);
    setPausedAr(settings.orderAcceptance.pausedMessage.ar);
    setWhatsapp(settings.whatsapp);
    setFacebookName(settings.facebookName);
    setFacebookUrl(settings.facebookUrl || '');
    setPickupEn(settings.pickupLocation.en);
    setPickupAr(settings.pickupLocation.ar);
    setFeePolicy(settings.delivery.feePolicy);
    setFixedFee(settings.delivery.fixedFee);
    setVfNumber(settings.payments.vodafoneCashNumber);
    setInstapayHandle(settings.payments.instapayHandle);
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.patch('/settings', {
        whatsapp,
        facebookName,
        facebookUrl,
        pickupLocation: { en: pickupEn, ar: pickupAr },
        orderAcceptance: {
          acceptingOrders,
          pausedMessage: { en: pausedEn, ar: pausedAr },
        },
        delivery: {
          feePolicy,
          fixedFee: Number(fixedFee || 0),
        },
        payments: {
          vodafoneCashNumber: vfNumber,
          instapayHandle,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  if (isLoading || !settings) return <Spinner />;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.nav.settings')}</h1>

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-brown-900">Order Acceptance Control (24/7 by default)</h2>
        <label className="inline-flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={acceptingOrders}
            onChange={(e) => setAcceptingOrders(e.target.checked)}
            className="h-4 w-4 accent-brown-700"
          />
          <span>Accepting New Orders</span>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea label="Paused Message (EN)" rows={2} value={pausedEn} onChange={(e) => setPausedEn(e.target.value)} />
          <Textarea label="Paused Message (AR)" rows={2} value={pausedAr} onChange={(e) => setPausedAr(e.target.value)} />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-brown-900">Business &amp; Contact Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="WhatsApp Number" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
          <Input label="Facebook Name" value={facebookName} onChange={(e) => setFacebookName(e.target.value)} />
          <Input label="Facebook URL (Optional)" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} />
          <div />
          <Input label="Pickup Location (EN) — Admin Configured" value={pickupEn} onChange={(e) => setPickupEn(e.target.value)} />
          <Input label="Pickup Location (AR) — Admin Configured" value={pickupAr} onChange={(e) => setPickupAr(e.target.value)} />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-brown-900">Delivery &amp; Payment Settings</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Delivery Fee Policy" value={feePolicy} onChange={(e) => setFeePolicy(e.target.value as 'manual' | 'fixed' | 'area')}>
            <option value="manual">Manual (Confirmed after review)</option>
            <option value="fixed">Fixed Fee</option>
            <option value="area">Area-Based Fee</option>
          </Select>
          <Input label="Fixed Delivery Fee (EGP)" type="number" value={fixedFee} onChange={(e) => setFixedFee(Number(e.target.value))} />
          <Input label="Vodafone Cash Number" value={vfNumber} onChange={(e) => setVfNumber(e.target.value)} />
          <Input label="InstaPay Handle / Phone" value={instapayHandle} onChange={(e) => setInstapayHandle(e.target.value)} />
        </div>
      </Card>

      <Button size="lg" onClick={() => saveMutation.mutate()} loading={saveMutation.isPending}>
        {t('common.save')} Settings
      </Button>
    </div>
  );
}
