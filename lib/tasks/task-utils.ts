import {NextAuthRequest} from "next-auth";
import {prisma} from "@/lib/prisma";
import {TaskSchema} from "@/lib/zod/task-schema";

export type RouteParams = {
    params: Promise<{ id: string }>;
}

/**
 * Retrieves the authenticated user based on the request.
 * @param req
 */
export async function getAuthenticatedUser(req: NextAuthRequest) {
    if (!req?.auth?.user?.email) {
        return null;
    }

    // Find the authenticated user by its mail
    return prisma.user.findUnique({
        where: { email: req.auth.user.email },
        select: { id: true }
    });
}

/**
 * Validates if the task is owned by the authenticated user.
 * @param taskId
 * @param userId
 */
export async function validateTaskOwnership(taskId: string, userId: string) {
    // Verify if the task is created by the authenticated user
    const task = await prisma.task.findUnique({
        where: { id: taskId },
        select: { createdById: true, createdBy: true }
    });

    return {
        isOwner: task && task.createdById === userId,
        taskCreator: task ? task.createdBy : null
    };
}

/**
 * Parses the form data from the request and validates it against the TaskSchema.
 * @param req
 * @param createdById
 */
export async function parseTaskFormData(req: NextAuthRequest, createdById: string) {
    try {
        const formDataPayload = await req.formData();

        return await TaskSchema.parseAsync({
            title: formDataPayload.get("title") as string,
            description: formDataPayload.get("description") as string,
            dueDate: formDataPayload.get("dueDate") as string, // Expecting yyyy-mm-dd format
            status: formDataPayload.get("status") as "TODO" | "IN_PROGRESS" | "DONE",
            assignedToId: formDataPayload.get("assignedTo") as string | null, // Expecting a user ID or null
            tags: JSON.parse((formDataPayload.get("tags") as string) || "[]"), // Expecting an array of tag names
            createdById // The authenticated user's ID
        });
    } catch (error) {
        console.error("Error parsing task data:", error);
        throw new Error("Invalid task data");
    }
}