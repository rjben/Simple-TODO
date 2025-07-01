import {auth} from "@/lib/auth/auth-signIn";
import {NextResponse} from "next/server";
import {Task} from "@/lib/generated/prisma";
import {TaskSchema} from "@/lib/zod/task-schema";
import {prisma} from "@/lib/prisma";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {NextApiRequest, NextApiResponse} from "next";

export async function PUT(req: NextApiRequest, res: NextApiResponse, {params: {id}}: { params: { id: string } }) {

    const session = await auth(req, res);

    // Verify if the user is authenticated
    if (!session) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    // Check if the ID is provided
    if (!id) {
        return NextResponse.json({error: "Task ID is required"}, {status: 400});
    }

    const body = await req.body as Task;

    const parsed = TaskSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json({error: parsed.error, status: 401});
    }

    // Extract the task data from the parsed body
    const {
        title,
        description,
        dueDate,
        status,
        assignedToId,
        tags = []
    } = parsed.data;

    // Verify if the task is created by the authenticated user
    const existingTask = await prisma.task.findUnique({
        where: {id}
    });

    if (!existingTask || existingTask.createdById !== session?.user?.id) {
        return NextResponse.json({error: ERROR_MESSAGES.TASK_FORBIDDEN}, {status: 403});
    }

    // Update the task in the database
    const updatedTask = await prisma.task.update({
        where: {id},
        data: {
            title,
            description,
            dueDate,
            status,
            assignedToId,
            tags: {
                // Code to avoid duplicate tags
                connectOrCreate: tags.map(name => ({
                    where: {name},
                    create: {name}
                }))
            },
        },
        include: {
            assignedTo: true, // Include the user assigned to the task
            tags: true, // Include the tags associated with the task
        },
    });

    return NextResponse.json(updatedTask, {status: 200});
}

export const DELETE = auth(async (req, { params })=> {
    // Verify if the user is authenticated
    if (!req?.auth?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    // Find the authenticated user by its mail
    const userAuthenticated = await prisma.user.findUnique({
        where: {email: req.auth.user.email!},
        select: {id: true}
    });

    // Extract the task ID from the request parameters
    const { id } = await params;

    // Check if the ID is provided
    if (!id) {
        return NextResponse.json({error: "Task ID is required"}, {status: 400});
    }

    // Verify if the task is created by the authenticated user
    const existingTask = await prisma.task.findUnique({
        where: {id}
    });

    if (!existingTask || existingTask.createdById !== userAuthenticated?.id) {
        return NextResponse.json({error: ERROR_MESSAGES.TASK_FORBIDDEN}, {status: 403});
    }

    await prisma.task.delete({where: {id}});
    return NextResponse.json({success: true}, {status: 200});
})