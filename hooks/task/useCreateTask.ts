import {useState} from "react";
import {TaskSchema} from "@/lib/zod/task-schema";
import {toast} from "sonner";
import {Task} from "@/lib/generated/prisma";
import {useGetAllUsers} from "@/hooks/useGetAllUsers";
import {useRouter} from "next/navigation";

export type CreateTaskInput = {
    title: string;
    description: string;
    dueDate: string; // ISO format
    status: "TODO" | "IN_PROGRESS" | "DONE";
    assignedToId?: string;
    tags: string[];
};

export function useCreateTask() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tags, setTags] = useState<string[]>([]);
    const [tag, setTag] = useState<string>("");
    const [assignedToId, setAssignedToId] = useState<string | null>(null);
    const [status, setStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE">("TODO");
    const { users } = useGetAllUsers()

    const [formData, setFormData] = useState<Omit<CreateTaskInput, "assignedToId" | "tags" | "status">>({
        title: "",
        description: "",
        dueDate: ""
    });

    const router = useRouter();


    const addTags = () => {
        if (tag.trim() !== "" && !tags.includes(tag)) {
            setTags([...tags, tag]);
            setTag(""); // Clear the input after adding
        }
    }

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {id, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const taskData: CreateTaskInput = {
            ...formData,
            assignedToId: assignedToId || undefined, // Only include if set
            dueDate: new Date(formData.dueDate).toISOString(),
            tags: tags, // Include the tags array
            status: status || "TODO" // Default to TODO if not set
        };

        // Verify the task schema
        const parsed = await TaskSchema.omit({ createdById: true }).parseAsync(taskData);
        if (!parsed) {
            setError("Invalid task data");
            return;
        }

        // Create a FormData object to send the task data
        const formDataPayload = new FormData();
        formDataPayload.append("title", parsed.title);
        formDataPayload.append("description", parsed.description);
        formDataPayload.append("dueDate", parsed.dueDate);
        formDataPayload.append("status", parsed.status || "TODO"); // Default to TODO if not provided
        if (assignedToId) formDataPayload.append("assignedTo", assignedToId);
        formDataPayload.append("tags", JSON.stringify(tags));

        try {
            const response = await fetch("/api/tasks", {
                method: "POST",
                body: formDataPayload,
            })

            if (!response.ok) {
                const errorData = await response.json();
                setError(errorData.error || "Failed to create task");
                return;
            }

            // Clear form data on successful task creation
            setFormData({
                title: "",
                description: "",
                dueDate: ""
            });
            setTags([]); // Clear tags
            setTag(""); // Clear tag input
            setAssignedToId(null); // Clear assigned user
            setStatus("TODO"); // Reset status to TODO
            setError(null); // Clear any previous errors

            const task: Task = await response.json();

            // Refetch the tasks list
            router.refresh();

            // Show success message or perform any additional actions
            toast.success(`Task:${task.title} created successfully!`, {
                duration: 5000,
            });

        } catch (error) {
            console.error("Error creating task:", error);
            setError("Failed to create task. Please try again later.");
            return;
        } finally {
            setIsLoading(false);
        }

    }

    return {
        isLoading, error, // loading and error states
        tags, setTags, tag, setTag, // tag management
        addTags, removeTag, // functions to add and remove tags
        assignedToId, setAssignedToId, // assigned user management
        status, setStatus, // status management
        formData, handleChange, handleSubmit, // form data and handlers
        users, // list of users for assignment
    }
}