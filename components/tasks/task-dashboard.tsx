"use client";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";
import TaskModal from "@/components/tasks/task-modal";
import {GetCreatedAssignedTaskParams} from "@/lib/data/getCreatedAssignedTask";
import TaskList from "@/components/tasks/task-list";
import {Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useState} from "react";
import {Task} from "@/lib/generated/prisma";

export default function TaskDashboard({ taskWithArrayTags: tasks, stats }: GetCreatedAssignedTaskParams) {

    // Modal type
    const [modalType, setModalType] = useState<"create" | "edit">("create");

    // Modal task
    const [modalTask, setModalTask] = useState<Task | null>(null);

    // Modal state
    const [isOpen, setIsOpen] = useState(false);

    // Handle on click add task
    const handleAddTask = () => {
        setIsOpen(true);
        setModalTask(null);
        setModalType("create");
    }

    // Handle on click edit task
    const handleEditTask = (task: Task) => {
        setIsOpen(true);
        setModalTask(task);
        setModalType("edit");
    }

    return (
        <>
            <Card className="w-full">
                <CardHeader className={"flex flex-col sm:flex-row lg:sticky top-0 bg-card"}>
                    <div className={"flex-auto"}>
                        <CardTitle className={"scroll-m-20 text-3xl font-extrabold tracking-tight text-balance"}>YOUR TASKS ({tasks?.length})</CardTitle>
                        <CardDescription>
                            Click on ‘Add Task’ to create a new task on the right.<br/>
                        </CardDescription>
                        <Separator className={"w-2/4 my-3"}/>
                        <p className={"scroll-m-20 text-sm hidden tracking-tight font-medium md:text-lg text-justify md:block"}>
                            <span className={"text-red-600 font-mono"}>OVERDUE: {stats?.overdueCount} </span> |
                            <span className={"text-gray-600 font-mono"}> TODO: {stats?.todoCount} </span> |
                            <span className={"text-blue-600 font-mono"}> IN PROGRESS: {stats?.inProgressCount} </span> |
                            <span className={"text-green-600 font-mono"}> DONE: {stats?.doneCount} </span>
                        </p>
                    </div>
                    <div className={"mt-4 justify-end text-right"}>
                        <Button onClick={handleAddTask}><Plus/> Add Task </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <TaskList tasks={tasks} onEdit={handleEditTask}/>
                </CardContent>
            </Card>
            <TaskModal isOpen={isOpen}
                       modalType={modalType}
                       task={modalTask || undefined}
            />
        </>
    )
}