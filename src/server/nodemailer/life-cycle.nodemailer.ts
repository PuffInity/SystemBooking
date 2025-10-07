import nodemailer, {Transporter} from 'nodemailer';
import {nodemailerConfig, defaultMailFrom} from "../../config/nodemailer.config.js";
import {createAppLogger} from "../../utils/logger/logger.js";


const mailLogger = createAppLogger({service: 'Nodemailer'})
let transporter: Transporter | null = null
let started = false


export async function nodemailerInit() {
    if (started) {
        mailLogger.warn('Nodemailer is ready, right now.', {started: started, transporter: transporter})
        return;
    }
    try {
        const t = nodemailer.createTransport(nodemailerConfig);

        await t.verify();

        transporter = t;
        started = true
        mailLogger.info('Nodemailer ready');
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        mailLogger.error('Nodemailer init failed', {message: message})
        throw error
    }
}



export function getMailTransporter (): Transporter {
    if(!transporter || !started) {
        mailLogger.error('Nodemailer is not ready, Call nodemailerInit() first', {
            started: started,
            transporter: !!transporter,
        })
        throw  new Error('Nodemailer is not ready')
    }
    return transporter;
}



export async function nodemailerShutdown() {
    if(!transporter) {
        mailLogger.warn('Nodemailer is not ready, mailShutdown() skip')
        return;
    }
    try {
        await transporter.close();
        mailLogger.info('Nodemailer closed');
    } catch(error) {
        const message = error instanceof Error ? error.message : String(error)
        mailLogger.error('Nodemailer shutdown failed', {message: message})
    }finally {
        started = false;
        transporter = null;
        mailLogger.info('Nodemailer state reset')
    }
}