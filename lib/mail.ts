import nodemailer from 'nodemailer';
import {ERROR_MESSAGES} from "@/lib/const/error";

type SendEmailParams = {
    to: string;
    name: string;
    subject: string;
    body: string;
}

export async function sendEmail({to, name, subject, body}: SendEmailParams) {
    const { SMTP_EMAIL, SMTP_PASSWORD } = process.env;

    const transport = nodemailer.createTransport({
       service: 'gmail',
       auth: {
           user: SMTP_EMAIL,
           pass: SMTP_PASSWORD,
       }
    });

    try {
        // Verify the SMTP transport connection
        const testResult = await transport.verify();

        if (!testResult) {
            throw new Error(ERROR_MESSAGES.SMTP_CONNECTION_FAILED);
        }

        const response = await transport.sendMail({
            from: `${SMTP_EMAIL}`,
            to,
            subject,
            html: body,
        });

        // Console for debugging purposes
        console.log(response);
    } catch (error) {
        // Console for debugging purposes
        console.error('Error sending email:', error);
        throw new Error('Failed to send email');
    }

}