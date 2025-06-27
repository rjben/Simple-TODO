import {createUser} from "@/lib/auth/auth-createUser";
import {User} from "@/lib/generated/prisma";
import {NextRequest, NextResponse} from "next/server";
import {ERROR_MESSAGES} from "@/lib/const/error";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json() as unknown as Omit<User, "passwordHash"> & { password: string };

        const result = await createUser(body);
        return NextResponse.json(result, { status: 201 });
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Handle known errors
            return NextResponse.json({ error: error.message }, { status: 400});
        }
        return NextResponse.json({ error: ERROR_MESSAGES.UNKNOW_ERROR });
    }
}