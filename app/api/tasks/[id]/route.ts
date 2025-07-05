import { auth } from "@/lib/auth/auth-signIn";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ERROR_MESSAGES } from "@/lib/const/error";
import {NextAuthRequest} from "next-auth";
import {getAuthenticatedUser, parseTaskFormData, RouteParams, validateTaskOwnership} from "@/lib/tasks/task-utils";
import {sendAssignedTaskNotification} from "@/lib/tasks/send-assigned-task-notification";

export const PUT = auth(async (req: NextAuthRequest, { params }: RouteParams) => {
    try {
        // Verify if the user is authenticated
        const userAuthenticated = await getAuthenticatedUser(req);
        if (!userAuthenticated) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Extract the task ID from the request parameters
        const { id } = await params;

        // Check if the ID is provided
        if (!id) {
            return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
        }

        // Verify if the task is created by the authenticated user
        const { isOwner, taskCreator } = await validateTaskOwnership(id, userAuthenticated.id);
        if (!isOwner) {
            return NextResponse.json(
                { error: ERROR_MESSAGES.TASK_FORBIDDEN },
                { status: 403 }
            );
        }

        // Parse and validate task data
        const parsed = await parseTaskFormData(req, userAuthenticated.id);

        // Extract the task data from the parsed body
        const {
            title,
            description,
            dueDate,
            status,
            assignedToId,
            tags,
        } = parsed;

        // Get the old task to check the modification
        const oldTask = await prisma.task.findUnique({
            where: { id },
            select: {
                assignedTo: true, // Include the user assigned to the task
            },
        });

        // Update the task in the database
        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                title,
                description,
                dueDate,
                status,
                assignedToId,
                tags: {
                    set: [], // Clear existing tags
                    // avoid duplicate tags
                    connectOrCreate: tags?.map(name => ({
                        where: { name },
                        create: { name }
                    }))
                },
            },
            include: {
                assignedTo: true, // Include the user assigned to the task
                tags: true, // Include the tags associated with the task
            },
        });

        // If the assigned user has changed,
        // send an email notification to the new assigned user
        // and the old assigned user
        if (oldTask?.assignedTo?.id !== assignedToId) {
            // for the new assigned user
            if (updatedTask?.assignedTo?.id && taskCreator?.name && updatedTask.title) {
                // Execute the notification not to block the response
                void( async () => {
                    try {
                        await sendAssignedTaskNotification(updatedTask.assignedTo!, taskCreator.name, updatedTask.title)
                    } catch (e) {
                        console.error("Error sending assigned task notification:", e);
                    }
                })()
            }

            // for the old assigned user
            if (oldTask?.assignedTo?.id && taskCreator?.name && updatedTask.title) {
                // Execute the notification not to block the response
                void (async () => {
                    try {
                        await sendAssignedTaskNotification(oldTask.assignedTo!, taskCreator.name, updatedTask.title, "updated")
                    } catch (e) {
                        console.error("Error sending updated task notification:", e);
                    }
                })()
            }

        }

        return NextResponse.json(updatedTask, { status: 200 });

    } catch (error) {
        console.error("Error updating task:", error);

        if (error instanceof Error && error.message === "Invalid task data") {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});

export const DELETE = auth(async (req: NextAuthRequest, { params }: RouteParams) => {
    try {
        // Verify if the user is authenticated
        const userAuthenticated = await getAuthenticatedUser(req);
        if (!userAuthenticated) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Extract the task ID from the request parameters
        const { id } = await params;

        // Check if the ID is provided
        if (!id) {
            return NextResponse.json({ error: "Task ID is required" }, { status: 400 });
        }

        // Verify if the task is created by the authenticated user
        const { isOwner } = await validateTaskOwnership(id, userAuthenticated.id);
        if (!isOwner) {
            return NextResponse.json(
                { error: ERROR_MESSAGES.TASK_FORBIDDEN },
                { status: 403 }
            );
        }

        // Delete the task
        await prisma.task.delete({ where: { id } });

        return NextResponse.json({ success: true }, { status: 200 });

    } catch (error) {
        console.error("Error deleting task:", error);

        // Handle case where task doesn't exist
        if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
            return NextResponse.json({ error: "Task not found" }, { status: 404 });
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
});