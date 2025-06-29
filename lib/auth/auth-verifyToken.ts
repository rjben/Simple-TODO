import {prisma} from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {ERROR_MESSAGES} from "@/lib/const/error";

type VerifyEmailOptions =
      { verificationType: "passwordReset"; newPassword: string }
    | { verificationType: "emailVerification" };

/**
 * Verifies a user's email or resets their password using a verification token.
 * @param token
 * @param options defaults to email verification, but can also be used for password reset
 * @param options.verificationType - The type of verification to perform, either "emailVerification" or "passwordReset".
 * @param options.newPassword - The new password to set if the verification type is "passwordReset".
 *
 * @returns {Promise<boolean>} Returns true if the verification is successful.
 */
export async function verifyToken(token: string, options: VerifyEmailOptions = { verificationType: "emailVerification" }): Promise<boolean> {
    const verificationToken = await prisma.verificationToken.findFirst({
        where: {
            token,
            expires: { gt: new Date() }
        }
    })

    if (!verificationToken) {
        throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    }

    // Logic for email verification
    if (options.verificationType === "emailVerification") {
        await prisma.user.update({
            where: { email: verificationToken.identifier },
            data: { emailVerified: new Date() }
        })
    }

    // Logic for password reset
    if (options.verificationType === "passwordReset") {
        const hashedPassword = await bcrypt.hash(options.newPassword, 12);
        await prisma.user.update({
            where: { email: verificationToken.identifier },
            data: { passwordHash: hashedPassword }
        });
    }

    await prisma.verificationToken.delete({
        where: {
            identifier_token: {
                identifier: verificationToken.identifier,
                token: verificationToken.token
            }
        }
    })

    return true
}