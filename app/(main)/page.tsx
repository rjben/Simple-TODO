import TaskDashboard from "@/components/tasks/task-dashboard";
import {TooltipProvider} from "@/components/ui/tooltip";
import {getCreatedAssignedTask} from "@/lib/data/getCreatedAssignedTask";

export default async function HomePage() {

    // Fetch tasks created or assigned to the user
    const data = await getCreatedAssignedTask();

    const { taskWithArrayTags: tasks, stats } = data || {};

    return (
        <div className="flex w-full flex-col lg:flex-row gap-4">
            <div className="lg:basis-1/3 basis-auto bg-gray-100 dark:bg-gray-800">
                Filters & Sort
            </div>
            <div className="lg:basis-2/3 basis-auto">
                <TooltipProvider>
                    <TaskDashboard taskWithArrayTags={tasks || []} stats={stats || {todoCount: 0, inProgressCount: 0, doneCount: 0, overdueCount: 0}} />
                </TooltipProvider>
            </div>
        </div>
    );
}