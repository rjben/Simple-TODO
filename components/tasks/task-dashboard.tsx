import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";
import TaskModal from "@/components/tasks/task-modal";
import {getCreatedAssignedTask} from "@/lib/data/getCreatedAssignedTask";
import TaskList from "@/components/tasks/task-list";

export default async function TaskDashboard() {

    // Fetch tasks created or assigned to the user
    const data = await getCreatedAssignedTask();

    const { taskWithArrayTags: tasks, stats } = data || {};
    
    return (
        <Card className="w-full">
            <CardHeader className={"flex flex-col sm:flex-row"}>
                <div className={"flex-auto"}>
                    <CardTitle className={"scroll-m-20 text-3xl font-extrabold tracking-tight text-balance"}>
                        YOUR TASKS ({
                        (stats?.todoCount || 0) +
                        (stats?.inProgressCount || 0) +
                        (stats?.doneCount || 0)
                    })
                    </CardTitle>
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
                    <TaskModal />
                </div>
            </CardHeader>
            <CardContent>
                <TaskList tasks={tasks ?? []}/>
            </CardContent>
        </Card>
    )
}