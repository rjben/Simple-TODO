import {auth} from "@/lib/auth/auth-signIn";
import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {Task} from "@/lib/generated/prisma";
import {isOverdue} from "@/lib/utils";

export type GetCreatedAssignedTaskParams = {
    taskWithArrayTags: Task[];
    stats: {
        todoCount: number;
        inProgressCount: number;
        doneCount: number;
        overdueCount: number;
    }
}

/**
 * Fetches tasks created or assigned to the current user.
 * This function retrieves tasks from the database where the current user is either the creator or assignee.
 * It also counts the number of tasks in different statuses (TODO, IN_PROGRESS, DONE) and identifies overdue tasks.
 * @return {Promise<GetCreatedAssignedTaskParams | void>} An object containing tasks and their statistics, or void if the user is not authenticated.
 */
export const getCreatedAssignedTask = async () : Promise<GetCreatedAssignedTaskParams | void> => {
    // Get the current user from the session
    const session = await auth();

    if (!session?.user?.email) {
        redirect("/authentification/login");
    } else {

        // Find the user in the database
        const userSession = await prisma.user.findUnique({
            where: {email: session.user.email},
            select: {
                id: true,
            }
        });

        // If userId is not found, redirect to login
        if (!userSession?.id) {
            redirect("/authentification/login");
        }

        // Load tasks from the server
        const tasks = await prisma.task.findMany({
            where: {
                OR: [
                    {createdById: userSession.id},
                    {assignedToId: userSession.id}
                ]
            },
            include: {
                tags: true, // Include tags if needed
                assignedTo: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        const taskWithArrayTags = tasks.map((task) => ({
            ...task,
            tags: task.tags ? task.tags.map(tag => tag.name) : [] // Convert tags to an array of names
        }))

        // Count Done, In Progress, and Todo tasks
        const todoCount = taskWithArrayTags.filter(task => task.status === "TODO").length;
        const inProgressCount = taskWithArrayTags.filter(task => task.status === "IN_PROGRESS").length;
        const doneCount = taskWithArrayTags.filter(task => task.status === "DONE").length;

        // Count overdue tasks
        const overdueCount = taskWithArrayTags.filter(task => isOverdue(task.dueDate) && task.status !== "DONE").length;

        return {
            taskWithArrayTags,
            stats: {
                todoCount,
                inProgressCount,
                doneCount,
                overdueCount
            }
        };
    }
}