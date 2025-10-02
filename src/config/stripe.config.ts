import Stripe from 'stripe'
import {stripeConfig} from "../validator/schemas/env/stripe.schema.js";

export const stripeApiKey = stripeConfig.STRIPE_SECRET_KEY;

export const stripeWebhookSecret = stripeConfig.STRIPE_WEBHOOK_SECRET;

export const stripeLogLevel = stripeConfig.STRIPE_LOG_LEVEL;

export const stripeClientOptions: Stripe.StripeConfig = {
    apiVersion: stripeConfig.STRIPE_API_VERSION as Stripe.LatestApiVersion,
    timeout: stripeConfig.STRIPE_TIMEOUT_MS,
    maxNetworkRetries: stripeConfig.STRIPE_MAX_NETWORK_RETRIES,
    telemetry: stripeConfig.STRIPE_ENABLE_TELEMETRY,
    httpClient: Stripe.createNodeHttpClient(),
    appInfo: {
        name: 'ForTime',
        version: '1.0.0'
    }
} as const;