import {confirmationMailTemplate} from "@/lib/template/auth/confirmation-mail";
import {User} from "@/lib/generated/prisma";
import {sendEmail} from "@/lib/mail";

/**
 * Send a password recovery email to the user.
 * @param email
 * @param name
 * @param token
 *
 * @returns {Promise<boolean>} Returns true if the email was sent successfully.
 */
export async function sendPasswordRecoveryEmail({ email, name }: User, token: string,) {

    const fullUrl = process.env.NEXT_BASE_URL + "/authentification/login/forgot-password/new-password?token=" + token;

    await sendEmail({
        to: email,
        subject: "Password Recovery",
        name: name,
        body: confirmationMailTemplate(fullUrl, {
            title: "TODO APP - Password Recovery",
            description: "Click the button below to reset your password.",
            buttonText: "Reset Password",
        }),
    })

    return true;
}

