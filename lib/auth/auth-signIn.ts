import NextAuth from "next-auth"
import { ZodError } from "zod"
import Credentials from "next-auth/providers/credentials"
import {signInSchema} from "@/lib/zod/signIn-schema";
import {prisma} from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {User} from "@/lib/generated/prisma";


type Credentials = Partial<Record<"email" | "password", unknown>>


const checkCredentials = async (credentials: Credentials): Promise<User | null> => {
    let user: User | null = null

    const { username, password } = await signInSchema.parseAsync(credentials)

    // Find the user in the database
    user = await prisma.user.findUnique({
        where: { username: username },
    })

    // The user is null if the email does not exist
    if (!user) {
        throw new Error("Invalid credentials.")
    }

    // Hash and compare the password using bcrypt
    const isValidUser = await bcrypt.compare(password, user.passwordHash)

    // Avoid authenticating the user if the password is incorrect
    // Or if the user is not verified
    if(!isValidUser || !user.emailVerified) {
        return null;
    }

    // return JSON object with the user data
    return user
}

export const { handlers, auth, signIn } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: {},
                password: {},
            },
            authorize: async (credentials):  Promise<User | null | undefined | { error: string }> =>{
                try {
                    return await checkCredentials(credentials);
                } catch (error) {
                    if (error instanceof ZodError) {
                        // Return `null` to indicate that the credentials are invalid
                        return null
                    }
                }
            },
        }),
    ],
})

