import { useState } from 'react';

export interface PaymentIntent {
  clientSecret: string;
  amount: number;
  currency: string;
  plan: 'premium' | 'enterprise';
}

export interface PaymentResult {
  success: boolean;
  paymentIntentId?: string;
  error?: string;
}

export function useStripePayment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processPayment = async (paymentIntent: PaymentIntent): Promise<PaymentResult> => {
    setLoading(true);
    setError(null);

    try {
      // Call backend to create payment intent
      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          plan: paymentIntent.plan,
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar intenção de pagamento');
      }

      const data = await response.json();

      // In a real app, you would use Stripe's payment sheet here
      // For now, we'll simulate a successful payment
      return {
        success: true,
        paymentIntentId: data.paymentIntentId,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const upgradeToPremium = async (userId: string): Promise<PaymentResult> => {
    return processPayment({
      clientSecret: '',
      amount: 9900, // R$ 99.00
      currency: 'BRL',
      plan: 'premium',
    });
  };

  return {
    processPayment,
    upgradeToPremium,
    loading,
    error,
  };
}
