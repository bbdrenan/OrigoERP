import { describe, it, expect } from 'vitest';

describe('Credentials Validation', () => {
  it('should have Mixpanel token configured', () => {
    const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
    expect(mixpanelToken).toBeDefined();
    expect(mixpanelToken).toBeTruthy();
    expect(mixpanelToken?.length).toBeGreaterThan(0);
    // Mixpanel tokens são hexadecimais
    expect(/^[a-f0-9]+$/.test(mixpanelToken || '')).toBe(true);
  });

  it('should have Stripe publishable key configured', () => {
    const stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    expect(stripePublishableKey).toBeDefined();
    expect(stripePublishableKey).toBeTruthy();
    // Stripe publishable keys começam com pk_test_ ou pk_live_
    expect(stripePublishableKey?.startsWith('pk_')).toBe(true);
  });

  it('should validate Mixpanel token format', () => {
    const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
    if (mixpanelToken) {
      // Mixpanel tokens são strings hexadecimais de 32 caracteres
      expect(mixpanelToken.length).toBeGreaterThanOrEqual(20);
      expect(/^[a-f0-9]+$/.test(mixpanelToken)).toBe(true);
    }
  });

  it('should validate Stripe publishable key format', () => {
    const stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (stripePublishableKey) {
      // Stripe keys têm formato: pk_test_... ou pk_live_...
      expect(stripePublishableKey.startsWith('pk_test_') || stripePublishableKey.startsWith('pk_live_')).toBe(true);
      expect(stripePublishableKey.length).toBeGreaterThan(20);
    }
  });

  it('should have valid Mixpanel token (not placeholder)', () => {
    const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
    expect(mixpanelToken).not.toBe('YOUR_MIXPANEL_TOKEN_HERE');
    expect(mixpanelToken).not.toBe('');
  });

  it('should have valid Stripe key (not placeholder)', () => {
    const stripeKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    expect(stripeKey).not.toBe('pk_test_YOUR_TEST_PUBLISHABLE_KEY');
    expect(stripeKey).not.toBe('pk_live_YOUR_LIVE_PUBLISHABLE_KEY');
    expect(stripeKey).not.toBe('');
  });

  it('should confirm credentials are set for production', () => {
    const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;
    const stripePublishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY;

    expect(mixpanelToken).toBeDefined();
    expect(stripePublishableKey).toBeDefined();

    // Ambas as credenciais devem estar configuradas
    expect(mixpanelToken && stripePublishableKey).toBeTruthy();
  });
});
