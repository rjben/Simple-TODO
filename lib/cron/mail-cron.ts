import cron from "node-cron"
import { prisma } from "@/lib/prisma"
import {sendEmail} from "@/lib/mail";
import {overdueTaskTemplate} from "@/lib/tasks/mail-template/overdue-task-template";

let isCronStarted = false

/**
 * Starts a cron job that runs every hour to send reminders for overdue tasks.
 * The job checks for tasks that are overdue and not marked as DONE,
 * then sends an email reminder to the assigned user or the task creator if no user is assigned.
 * * @returns {void}
 */
export function startOverdueTaskCron(): void {
    // Prevent multiple instances of the cron job from starting
    if (isCronStarted) return
    isCronStarted = true


    console.log("[CRON] Initializing job...")

    // Schedule the cron job to run every hour
    cron.schedule("0 * * * *", async () => {
        console.log("[CRON] Running overdue task reminder...")

        const now = new Date()

        // Take all tasks that are overdue and not marked as DONE
        const overdueTasks = await prisma.task.findMany({
            where: {
                dueDate: { lt: now },
                status: { not: "DONE" },
            },
            include: {
                assignedTo: true,
                createdBy: true,
            },
        })

        for (const task of overdueTasks) {
            // If the task has no assigned user, send the reminder to the creator
            const recipient = task.assignedTo?.email || task.createdBy.email

            await sendEmail({
                to: recipient,
                subject: `Reminder: Task "${task.title}" is overdue`,
                body: overdueTaskTemplate({
                        title: `TODO APP - Task Overdue Reminder`,
                        task
                    })
            })

            console.log(`✅ Reminder sent for task "${task.title}" to ${recipient}`)
        }

        console.log(`[CRON] ${overdueTasks.length} overdue task(s) processed.`)
    })
}
