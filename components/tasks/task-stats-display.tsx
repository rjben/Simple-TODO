import {GetCreatedAssignedTaskParams} from "@/lib/data/getCreatedAssignedTask";

export function TaskStatsDisplay({ stats }: { stats: GetCreatedAssignedTaskParams["stats"]}) {
    return (
        <p className={"scroll-m-20 text-sm hidden tracking-tight font-medium md:text-lg text-justify md:block"}>
            <span className={"text-red-600 font-mono"}>OVERDUE: {stats?.overdueCount} </span> |
            <span className={"text-gray-600 font-mono"}> TODO: {stats?.todoCount} </span> |
            <span className={"text-blue-600 font-mono"}> IN PROGRESS: {stats?.inProgressCount} </span> |
            <span className={"text-green-600 font-mono"}> DONE: {stats?.doneCount} </span>
        </p>
    )
}