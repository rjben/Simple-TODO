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

    const { email, password } = await signInSchema.parseAsync(credentials)

    // Find the user in the database
    user = await prisma.user.findUnique({
        where: { email },
    })

    // The user is null if the email does not exist
    if (!user) {
        throw new Error("Invalid credentials.")
    }

    // Hash and compare the password using bcrypt
    const isValidUser = await bcrypt.compare(password, user.passwordHash)

    if(!isValidUser) {
        return null;
    }

    // Verify the email is verified
    if (!user.emailVerified) {
        throw new Error("Email not verified.");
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
            authorize: async (credentials):  Promise<User | null | undefined> =>{
                try {
                    const user = await checkCredentials(credentials);
                    if (!user) {
                        return null;
                    }
                    return user;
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

