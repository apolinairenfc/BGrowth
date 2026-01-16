/**
 * =====================================================
 * CONFIGURATION STRIPE
 * =====================================================
 */

import { loadStripe } from '@stripe/stripe-js';

// Clé publique Stripe (peut être exposée côté client)
const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// Initialiser Stripe
export const stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);

// Configuration de base pour Elements (sera surchargée par les options spécifiques)
export const stripeOptions = {
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#0066cc',
      colorBackground: '#ffffff',
      colorText: '#30313d',
      colorDanger: '#df1b41',
      fontFamily: 'system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '6px',
    },
  },
};
