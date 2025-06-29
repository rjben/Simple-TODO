import {confirmationMailTemplate} from "@/lib/template/auth/confirmation-mail";
import {User} from "@/lib/generated/prisma";
import {sendEmail} from "@/lib/mail";

/**
 * Sends a verification email to the user with a confirmation link.
 * @param email
 * @param name
 * @param token
 *
 * @returns {Promise<boolean>} Returns true if the email was sent successfully.
 */
export async function sendVerificationEmail({ email, name }: User, token: string) {

    const fullUrl = process.env.NEXT_BASE_URL + "/api/auth/verify?token=" + token;

    await sendEmail({
        to: email,
        subject: "Verify your email address",
        name: name,
        body: confirmationMailTemplate(fullUrl),
    })

    return true;
}

