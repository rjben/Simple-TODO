import {prisma} from "@/lib/prisma";

export async function verifyEmail(token: string) {
    const verificationToken = await prisma.verificationToken.findFirst({
        where: {
            token,
            expires: { gt: new Date() }
        }
    })

    if (!verificationToken) {
        throw new Error()
    }

    await prisma.user.update({
        where: { email: verificationToken.identifier },
        data: { emailVerified: new Date() }
    })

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