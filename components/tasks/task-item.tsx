"use client";

import {Card} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Calendar, Edit, TrashIcon, User2} from "lucide-react";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import {Badge} from "@/components/ui/badge";
import {Task, User} from "@/lib/generated/prisma";
import {formatDueDate, isOverdue} from "@/lib/utils";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import {useSession} from "next-auth/react";

type TaskProps = {
    task: Task & { tags?: string[], createdBy?: User, assignedTo?: User | null };
}
export default function TaskItem({
                                     task: {
                                         title,
                                         status,
                                         dueDate,
                                         createdBy,
                                         assignedTo,
                                         description,
                                         id,
                                         tags
                                     }
                                 }: TaskProps) {
    // Get the current session
    const session = useSession();

    // Is the creator
    const isCreator = session?.data?.user?.email === createdBy?.email;

    // Is the task overdue?
    const isTaskOverdue = isOverdue(dueDate) && status !== "DONE";

    // Determine the color based on the task status
    const taskStatusColor = isTaskOverdue ? "border-red-500 bg-red-100" :
        (status === "TODO" ? "border-l-gray-500  bg-gray-100" :
            status === "IN_PROGRESS" ? "border-l-blue-500  bg-blue-100" :
                status === "DONE" ? "border-l-green-500  bg-green-100" : "")


    // Badge color based on the task status
    const badgeStatusColor = isTaskOverdue ? "border-red-500  bg-red-200 text-red-500" :
        (status === "TODO" ? "border-gray-500  bg-gray-200 text-gray-500" :
            status === "IN_PROGRESS" ? "border-blue-500  bg-blue-200 text-blue-500" :
                status === "DONE" ? "border-green-500  bg-green-200 text-green-500" : "")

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
                    toast.error("Failed to delete task");
                    return;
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

    return (
        <Card className={`w-full p-4 flex flex-col gap-2
                            hover:shadow-lg transition ease-in-out duration-200
                            border-l-8 ${taskStatusColor}`}>
            <div className={"flex flex-row"}>
                <div className={"flex-auto"}>
                    <h4 className="scroll-m-20 text-2xl font-semibold tracking-tight">
                        {title}
                    </h4>
                </div>
                { isCreator && (<div className={"justify-end flex gap-2"}>
                    <Tooltip>
                        <TooltipTrigger>
                            <Button variant={"outline"} size={"icon"}><Edit/></Button>
                        </TooltipTrigger>
                        <TooltipContent>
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
            <p className="leading-7 text-gray-600 dark:text-gray-400 text-justify">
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