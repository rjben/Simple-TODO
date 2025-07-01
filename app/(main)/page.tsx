import TaskDashboard from "@/components/tasks/task-dashboard";
import {TooltipProvider} from "@/components/ui/tooltip";

export default function HomePage() {

    return (
        <div className="flex w-full flex-col lg:flex-row gap-4">
            <div className="lg:basis-1/3 basis-auto bg-gray-100 dark:bg-gray-800">
                Filters & Sort
            </div>
            <div className="lg:basis-2/3 basis-auto">
                <TooltipProvider>
                    <TaskDashboard/>
                </TooltipProvider>
            </div>
        </div>
    );
}