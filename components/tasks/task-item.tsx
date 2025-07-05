import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Calendar, Edit, Paperclip, TimerResetIcon, TrashIcon, User2} from "lucide-react";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {Badge} from "@/components/ui/badge";
import {Attachment, Task, User} from "@/lib/generated/prisma";
import {formatDueDate, isOverdue} from "@/lib/utils";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import {useSession} from "next-auth/react";
import {useTheme} from "next-themes";
import {useEffect, useState} from "react";
import Link from "next/link";

type TaskProps = {
    task: Task & { tags?: string[], createdBy?: User, assignedTo?: User | null, attachment?: Attachment[] };
    onEdit: (task: Task & { tags?: string[], createdBy?: User, assignedTo?: User | null }) => void;
}

export default function TaskItem({
                                     task,
                                     onEdit,
                                 }: TaskProps) {


    // Destructure task properties
    const { id, title, description, dueDate, status, tags, assignedTo, createdBy } = task;

    // Get the current session
    const session = useSession();

    // Is the creator
    const isCreator = session?.data?.user?.email === createdBy?.email;

    // Is it done?
    const isDone = status === "DONE";
    const isTodo = status === "TODO";
    const isInProgress = status === "IN_PROGRESS";

    // Is the task overdue?
    const isTaskOverdue = isOverdue(dueDate) && !isDone;

    // Get theme
    const { resolvedTheme } = useTheme();

    const [mounted, setMounted] = useState(false);
    // Ensure the component is mounted before rendering to avoid hydration issues
    useEffect(() => setMounted(true), []);

    const bgAccentColor = resolvedTheme === "dark" ? {
        taskOverdueColor: `border-red-500 bg-red-950`,
        todoColor: `border-l-gray-500 bg-gray-950`,
        inProgressColor: `border-l-blue-500 bg-blue-950`,
        doneColor: `border-l-green-500 bg-green-950`
    }: {
        taskOverdueColor: `border-red-500 bg-red-100`,
        todoColor: `border-l-gray-500 bg-gray-100`,
        inProgressColor: `border-l-blue-500 bg-blue-100`,
        doneColor: `border-l-green-500 bg-green-100`
    }
    // Determine the color based on the task status
    const taskStatusColor = isTaskOverdue ? bgAccentColor.taskOverdueColor :
        (isTodo ? bgAccentColor.todoColor :
            isInProgress ? bgAccentColor.inProgressColor :
                isDone ? bgAccentColor.doneColor : "")


    // Badge color based on the task status
    const badgeStatusColor = isTaskOverdue ? "border-red-500  bg-red-200 text-red-500" :
        (isTodo ? "border-gray-500  bg-gray-200 text-gray-500" :
            isInProgress ? "border-blue-500  bg-blue-200 text-blue-500" :
                isDone ? "border-green-500  bg-green-200 text-green-500" : "")

    // Use Next.js router for navigation
    const router = useRouter();

    // Handle the delete action
    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this task?")) {
            try {
                const response = await fetch(`/api/tasks/${id}`, {
                    method: "DELETE",
                });
                if (!response.ok) {
                    throw new Error("Failed to delete task");
                }

                // Update the UI
                router.refresh();

                // Show a success message
                toast.info("Task deleted successfully!", {
                    duration: 2000,
                })
            } catch (error) {
                console.error("Error deleting task:", error);
            }
        }
    };

    // If not mounted, return null to avoid hydration issues
    if (!mounted) return null;
    return (
        <Card className={`w-full p-4 flex flex-col gap-2
                            hover:shadow-lg transition ease-in-out duration-200
                            border-l-8 ${taskStatusColor}`}>
            <div className={"flex flex-row"}>
                <div className={"flex-auto"}>
                    <h4 className={`scroll-m-20 text-2xl font-semibold tracking-tight ${isDone ? "line-through" : ""}`}>
                        {title}
                    </h4>
                </div>
                { isCreator && (<div className={"justify-end flex gap-2 bg-green-"}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant={"outline"} size={"icon"} onClick={() => onEdit(task)}><Edit/></Button>
                        </TooltipTrigger>
                        <TooltipContent asChild>
                            <p>Edit this task</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant={"destructive"} size={"icon"} onClick={() => handleDelete(id)}><TrashIcon/></Button>
                        </TooltipTrigger>
                        <TooltipContent asChild>
                            <p>Delete this task</p>
                        </TooltipContent>
                    </Tooltip>
                </div>)}
            </div>
            <p className={`leading-7 text-gray-600 dark:text-gray-400 text-justify ${isDone ? "line-through" : ""}`}>
                {description}
            </p>
            <div className={"flex gap-2 flex-wrap"}>
                <Badge variant="outline" className={`${badgeStatusColor}`}>{status}</Badge>
                {tags?.map((tag, index) => (
                    <Badge
                        key={index}
                        variant="secondary"
                        className="bg-purple-300 text-purple-800 accent-purple-400"
                    >
                        #{tag}
                    </Badge>
                ))}
            </div>
            <div className={"flex gap-4 flex-wrap"}>
                {
                    task.attachment && task.attachment.map((attachment) => (
                        <Link href={attachment.url} key={attachment.id} target={`_blank`}>
                            <div
                                className="flex flex-row gap-1 ml-auto text-sm underline-offset-4 hover:underline cursor-pointer text-foreground mt-5"
                            >
                                <Paperclip className={"size-4"}/> File: {attachment.name}
                            </div>
                        </Link>
                    ))
                }
            </div>
            <div className="flex gap-10 mt-4">
                <div className={"flex gap-1 font-medium " + (isTaskOverdue ? "text-red-500" : "")}>
                    <Calendar className={"size-5"}/> {formatDueDate(dueDate) + (isTaskOverdue ? " (Overdue)" : "")}
                </div>
                <div className={"flex gap-1 font-medium"}>
                    {assignedTo?.name && <User2 className={"size-5"}/>} {assignedTo?.name}
                </div>
            </div>
        </Card>
    );
}