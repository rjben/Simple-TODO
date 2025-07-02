// Define the input shape for creating a task
export type CreateTaskInput = {
    title: string;
    description: string;
    dueDate: string; // ISO format
    status?: "TODO" | "IN_PROGRESS" | "DONE";
    assignedToId?: string;
    tags?: string[];
};
