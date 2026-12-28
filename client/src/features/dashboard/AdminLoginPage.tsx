import { useState } from 'react';
import { CakeSlice, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { api, getErrorMessage } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { AdminUser, ApiResponse } from '../../types';

export function AdminLoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setAdmin = useAuthStore((s) => s.setAdmin);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<ApiResponse<{ admin: AdminUser }>>('/auth/login', {
        email: email.trim(),
        password,
      });
      setAdmin(data.data.admin);
      toast.success(`Welcome back, ${data.data.admin.name}`);
      navigate('/admin');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid credentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blush-100 via-cream to-beige-100 p-4">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-blush-200 shadow-sm">
            <img src="/images/brand-character.jpg" alt="SonSon Cake & Bakery" className="h-full w-full object-cover" />
          </div>
          <h1 className="font-display text-2xl font-bold text-brown-900">{t('admin.loginTitle')}</h1>
          <p className="text-xs text-brown-500">{t('admin.loginSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t('admin.email')}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label={t('admin.password')}
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            <Lock className="h-4 w-4" />
            <span>{t('admin.signIn')}</span>
          </Button>
        </form>
      </Card>
    </div>
  );
}
