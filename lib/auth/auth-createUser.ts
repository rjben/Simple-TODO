import {prisma} from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {User} from "@/lib/generated/prisma";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {sendEmail} from "@/lib/mail";
import {confirmationMailTemplate} from "@/lib/template/auth/confirmation-mail";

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

    // Create a new verification token
    const token = crypto.randomUUID()
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h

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

    // Mask the password hash in the response
    user.passwordHash = "************************"

    return user
}

async function sendVerificationEmail({ email, name }: User, token: string) {

    const fullUrl = process.env.NEXT_BASE_URL + "/api/auth/verify?token=" + token;

    await sendEmail({
        to: email,
        subject: "Verify your email address",
        name: name,
        body: confirmationMailTemplate(fullUrl),
    })
}

