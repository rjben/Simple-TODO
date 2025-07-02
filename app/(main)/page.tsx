import TaskDashboard from "@/components/tasks/task-dashboard";
import {TooltipProvider} from "@/components/ui/tooltip";
import {getCreatedAssignedTask} from "@/lib/data/getCreatedAssignedTask";
import TaskFilter from "@/components/tasks/task-filter";

type HomePageProps = {
    searchParams: {
        assignedToId: string;
        status?: "TODO" | "IN_PROGRESS" | "DONE";
        orderBy?: "dueDate" | "title" | "status";
        orderDirection?: "asc" | "desc";
        title?: string;
    };
}

export default async function HomePage({ searchParams }: HomePageProps) {

    // Extract filters from URL search parameters
    const filters = {
        status: searchParams.status || "ALL", // Default to "ALL" if no status is provided
        assignedToId: searchParams.assignedToId || null, // Use the userId from params or null if not provided
        orderBy: searchParams.orderBy || "dueDate", // Default to "dueDate" if no orderBy is provided
        orderDirection: searchParams.orderDirection || "asc", // Default to "asc" if no orderDirection is provided
        title: searchParams.title || "" // Default to empty string if no title is provided
    }

    // Fetch tasks created or assigned to the user
    const data = await getCreatedAssignedTask(filters);

    const { taskWithArrayTags: tasks, stats } = data || {};

    return (
        <div className="flex w-full flex-col lg:flex-row gap-4">
            <div className="lg:basis-1/3 basis-auto">
               <TaskFilter/>
            </div>
            <div className="lg:basis-2/3 basis-auto">
                <TooltipProvider>
                    <TaskDashboard taskWithArrayTags={tasks || []} stats={stats || {todoCount: 0, inProgressCount: 0, doneCount: 0, overdueCount: 0}} />
                </TooltipProvider>
            </div>
        </div>
    );
}