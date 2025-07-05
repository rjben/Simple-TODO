import {User} from "@/lib/generated/prisma";
import {sendEmail} from "@/lib/mail";
import {assignedTemplate} from "@/lib/tasks/mail-template/assigned-template";


/**
 * Sends a notification email when a task is assigned or updated.
 * @param email
 * @param name
 * @param taskCreator - The name of the user who created or updated the task
 * @param taskTitle - The title of the task
 * @param mailType - "assigned" for new task assignment, "updated" for task update
 */
export async function sendAssignedTaskNotification({ email, name }: User, taskCreator: string, taskTitle: string, mailType: "assigned" | "updated" = "assigned") {

    const fullUrl = process.env.NEXT_BASE_URL + "/?title=" + taskTitle;

    const subject = mailType === "assigned" ? "New Task Assigned" : "Task Updated";

    const mailBody =  mailType === "assigned" ? {
            title: "TODO APP - New Task Assigned",
            description: `You have been assigned a new task: <strong>${taskTitle}</strong> assigned by <strong>${taskCreator}</strong>. Please check it out.`,
            buttonText: "View Task",
        }: {
            title: "TODO APP - Task Updated",
            description: `The task <strong>${taskTitle}</strong> has been unassigned from you by <strong>${taskCreator}</strong>.`,
    }

    await sendEmail({
        to: email,
        subject,
        name: name,
        body: assignedTemplate(fullUrl, mailBody),
    })

    return true;
}

