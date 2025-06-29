import {prisma} from "@/lib/prisma";
import {User} from "@/lib/generated/prisma";
import {generateToken} from "@/lib/auth/utils/generate-token";
import {sendPasswordRecoveryEmail} from "@/lib/auth/utils/send-passwordRecovery-email";
import {ERROR_MESSAGES} from "@/lib/const/error";

/**
 * Initiates the password recovery process by generating a token and sending a recovery email to the user.
 * @param email
 *
 * @returns {Promise<boolean>} Returns true if the password recovery email was sent successfully.
 */
export async function passwordRecovery( {email}: { email: string }): Promise<boolean> {

    const user: User | null = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    const {token, expires} = generateToken();


    await prisma.verificationToken.create({
        data: {
            identifier: user.email,
            token,
            expires,
        }
    })

    await sendPasswordRecoveryEmail(user, token)

    return true;
}
