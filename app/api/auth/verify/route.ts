import {ERROR_MESSAGES} from "@/lib/const/error";
import {verifyToken} from "@/lib/auth/auth-verifyToken";
import {NextRequest, NextResponse} from "next/server";

export async function GET(req: NextRequest) {

    // Extract the token from the query parameters
    const token = new URL(req.url).searchParams.get("token");

    if (typeof token !== "string") {
        return NextResponse.json({ error: ERROR_MESSAGES.TOKEN_REQUIRED }, { status: 400 });
    }

    try {
        const result = await verifyToken(token);

        if (result) {
            // Redirect to the login page after successful verification
            return NextResponse.redirect(new URL("/authentification/login?emailVerified=true", req.url));
        }
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Handle known errors
            if (error.message === "Invalid or expired token") {
                return NextResponse.json({ error: ERROR_MESSAGES.EXPIRED_TOKEN }, { status: 400 });
            }
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
    }
}
