// Create a new task
import {auth} from "@/lib/auth/auth-signIn";
import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";

export const GET = auth(async (req) => {

    // Verify if the user is authenticated
    if (!req?.auth?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    try {
        // Find all users task
        const user = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
            }
        });

        return NextResponse.json(user, {status: 200});
    } catch (error) {
        console.error("Error fetching users:", error);
        return NextResponse.json({error: "Failed to fetch users"}, {status: 500});
    }
});