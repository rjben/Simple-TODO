import {auth} from "@/lib/auth/auth-signIn";
import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {$Enums, Prisma, Task} from "@/lib/generated/prisma";
import {isOverdue} from "@/lib/utils";
import TaskWhereInput = Prisma.TaskWhereInput;
import Status = $Enums.Status;

export type GetCreatedAssignedTaskParams = {
    taskWithArrayTags: Task[];
    stats: {
        todoCount: number;
        inProgressCount: number;
        doneCount: number;
        overdueCount: number;
    }
}

export type GetCreatedAssignedTaskFilters = {
    status: string,
    assignedToId: string | null,
    orderBy: "dueDate" | "title" | "status",
    orderDirection: "asc" | "desc",
    title?: string
}

/**
 * Fetches tasks created or assigned to the current user based on provided filters.
 *
 * @param filters - Filters to apply when fetching tasks.
 * @param filters.status - The status of the tasks to filter by (e.g., "TODO", "IN_PROGRESS", "DONE", or "ALL").
 * @param filters.assignedToId - The ID of the user to filter tasks assigned to, or null for all users.
 * @param filters.orderBy - The field to order tasks by (e.g., "dueDate", "title", "status").
 * @param filters.orderDirection - The direction to order tasks (either "asc" or "desc").
 * @param filters.title - Optional title filter to search tasks by their title.
 * @returns An object containing tasks and their statistics, or void if the user is not authenticated.
 */
export const getCreatedAssignedTask = async (filters: GetCreatedAssignedTaskFilters) : Promise<GetCreatedAssignedTaskParams | void> => {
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

        let baseWhere: TaskWhereInput = {
            OR: [
                {createdById: userSession.id},
                {assignedToId: userSession.id}
            ]
        }

        // Apply name filter if provided
        if (filters.title) {
            baseWhere = {
                AND: [
                    baseWhere,
                    {
                        title: {
                            contains: filters.title,
                        }
                    }
                ]
            }
        }

        // Apply filters if provided
        if (filters.status && filters.status !== "ALL") {
            baseWhere = {
                AND: [
                    baseWhere,
                    {status: filters.status as Status}
                ]
            }
        }

        // If assignedToId is provided, filter by it
        if (filters.assignedToId) {
            baseWhere = {
                AND: [
                    baseWhere,
                    {assignedToId: filters.assignedToId}
                ]
            }
        }

        // Order tasks by dueDate, title, status, or createdAt
        const orderBy: Prisma.TaskOrderByWithRelationInput = {
            dueDate: filters.orderBy === "dueDate" ? (filters.orderDirection === "asc" ? "asc" : "desc") : undefined,
            title: filters.orderBy === "title" ? (filters.orderDirection === "asc" ? "asc" : "desc") : undefined,
            status: filters.orderBy === "status" ? (filters.orderDirection === "asc" ? "asc" : "desc") : undefined,
        }

        // Load tasks from the server
        const tasks = await prisma.task.findMany({
            where: baseWhere,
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
                },
                attachment: {
                    select: {
                        id: true,
                        name: true,
                        url: true
                    }
                }
            },
            orderBy: orderBy,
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