import {NextRequest, NextResponse} from "next/server";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {newPassword} from "@/lib/auth/new-password";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as { token: string, password: string }

        const result = await newPassword(body)
        return NextResponse.json(result, { status: 201 });
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Handle known errors
            return NextResponse.json({ error: error.message }, { status: 400});
        }
        return NextResponse.json({ error: ERROR_MESSAGES.UNKNOW_ERROR });
    }
}