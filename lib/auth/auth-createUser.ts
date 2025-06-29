import {prisma} from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {User} from "@/lib/generated/prisma";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {sendVerificationEmail} from "@/lib/auth/utils/send-verification-email";
import {generateToken} from "@/lib/auth/utils/generate-token";

/**
 * Creates a new user in the database.
 * @param username
 * @param name
 * @param email
 * @param password
 *
 * @returns {Promise<User>} Returns the created user object with masked password hash.
 */
export async function createUser({ username, name, email, password }: Omit<User, "passwordHash"> & { password: string }) {
    const existingUser = await prisma.user.findUnique({
        where: { username }
    })

    // Check if the user already exists
    if (existingUser) {
        throw new Error(ERROR_MESSAGES.USER_ALREADY_EXISTS)
    }

    const existingEmail = await prisma.user.findUnique({
        where: { email }
    });

    // Check if the email is already registered
    if (existingEmail) {
        throw new Error(ERROR_MESSAGES.EMAIL_ALREADY_USED);
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const {token, expires} = generateToken();

    const user: User = await prisma.user.create({
        data: {
            username,
            passwordHash,
            email,
            name,
        }
    })

    await prisma.verificationToken.create({
        data: {
            identifier: email,
            token,
            expires,
        }
    })

    await sendVerificationEmail(user, token)

    // Mask the password hashed in the response
    user.passwordHash = "************************"

    return user
}
