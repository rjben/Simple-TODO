import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/auth-signIn";
import {TaskSchema} from "@/lib/zod/task-schema";
import {prisma} from "@/lib/prisma";
import {sendAssignedTaskNotification} from "@/lib/tasks/send-assigned-task-notification";

// Create a new task
export const POST = auth(async (req) => {

    // Verify if the user is authenticated
    if (!req?.auth?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    // Find the authenticated user by its mail
    const userAuthenticated = await prisma.user.findUnique({
        where: {email: req.auth.user.email!},
        select: {id: true, name: true, email: true},
    });

    let parsed;

    try {
        const formDataPayload = await req.formData();
        
        parsed = await TaskSchema.parseAsync({
            title: formDataPayload.get("title") as string,
            description: formDataPayload.get("description") as string,
            dueDate: formDataPayload.get("dueDate") as string, // Expecting yyyy-mm-dd format
            status: formDataPayload.get("status") as "TODO" | "IN_PROGRESS" | "DONE",
            assignedToId: formDataPayload.get("assignedTo") as string | null, // Expecting a user ID or null
            tags: JSON.parse(formDataPayload.get("tags") as string) || [], // Expecting an array of tag names,
            createdById: userAuthenticated?.id // The authenticated user's ID
        });
    } catch (error) {
        console.error("Error parsing task data:", error);
        return NextResponse.json({error: "Invalid task data"}, {status: 400});
    }

    // Extract the task data from the parsed body
    const {
        title,
        description,
        dueDate,
        status,
        assignedToId,
        tags,
        createdById
    } = parsed;

    try {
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
                        where: {name},
                        create: {name}
                    }))
                },
                createdById
            },
            include: {
                assignedTo: true, // Include the user assigned to the task
                tags: true, // Include the tags associated with the task
            },
        });

        // Send the task to associated users
        if (task?.assignedTo?.id && userAuthenticated?.name && task.title) {
            await sendAssignedTaskNotification(task.assignedTo, userAuthenticated.name, task.title)
        }

        return NextResponse.json(task, {status: 201});
    } catch (error) {
        console.error("Error creating task:", error);
        return NextResponse.json({error: "Failed to create task. Please try again later."}, {status: 500});
    }
});
