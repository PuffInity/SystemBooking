import Stripe from 'stripe'
import {stripeApiKey, stripeClientOptions, stripeLogLevel} from "../../config/stripe.config.js";
import {createAppLogger} from "../../utils/logger/logger.js";

const stripeLogger = createAppLogger({service: 'Stripe'});

let stripeClient: Stripe | null = null;
let started = false;


export async function stripeInit() {
    if (started) {
        stripeLogger.warn('Stripe is ready, right now.', {started: started, stripe: stripeClient})
        return;
    }

    try {
        stripeClient = new Stripe(stripeApiKey, stripeClientOptions)

        const balance = await stripeClient.balance.retrieve()
        stripeLogger.info('Stripe is ready', {available: balance.available.length})

        started = true
    } catch (error) {

        const message = error instanceof Error ? error.message : String(error)
        stripeLogger.error('Stripe init failed', {message: message})

        stripeClient = null;
        started = false
    }
}

export async function stripeShutdown(): Promise<void> {
    if(!stripeClient || !started) {
        stripeLogger.warn('Stripe is not ready, stripeInit() skip');
        return;
    }
    try{
     stripeLogger.info('Stripe closed')
    } finally {
        started = false;
        stripeClient = null;
        stripeLogger.info('Stripe state reset');
    }
}