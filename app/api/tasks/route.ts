import { NextResponse } from "next/server";
import {auth} from "@/lib/auth/auth-signIn";
import {Task} from "@/lib/generated/prisma";
import {TaskSchema} from "@/lib/zod/task-schema";
import {prisma} from "@/lib/prisma";
import {NextApiRequest, NextApiResponse} from "next";

// Create a new task
export default async function POST(req: NextApiRequest, res: NextApiResponse) {

    //
    const session = await auth(req, res);


    // Verify if the user is authenticated
    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body  = await req.body as Task;
    const parsed = TaskSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error, status: 401 });
    }

    // Extract the task data from the parsed body
    const {
        title,
        description,
        dueDate,
        status,
        assignedToId,
        tags
    } = parsed.data;

    // Create the task in the database
    const task = await prisma.task.create({
        data: {
            title,
            description,
            dueDate,
            status,
            assignedToId,
            tags: {
                // Code to avoid duplicate tags
                connectOrCreate: tags?.map(name => ({
                    where: { name },
                    create: { name }
                }))
            },
            createdById: session.user?.id || "", // the authenticated user's ID
        },
        include: {
            assignedTo: true, // Include the user assigned to the task
            tags: true, // Include the tags associated with the task
        },
    });

    return NextResponse.json(task, { status: 201});
}
