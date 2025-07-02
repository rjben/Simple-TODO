import {Task, User} from "@/lib/generated/prisma";
import TaskItem from "@/components/tasks/task-item";
import {SessionProvider} from "next-auth/react";

type taskListProps = {
    tasks: (Task & { createdBy?: User })[];
    onEdit: (task: Task) => void;
}

export default function TaskList({ tasks, onEdit }: taskListProps) {

    return (
        <SessionProvider>
            <div className={"flex flex-col gap-4"}>
                {tasks?.map((task) => (
                    <TaskItem key={task.id} task={task} onEdit={onEdit}/>
                ))}
            </div>
        </SessionProvider>
    )
}