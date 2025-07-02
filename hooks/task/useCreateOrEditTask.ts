import {useEffect, useState} from "react";
import {TaskSchema} from "@/lib/zod/task-schema";
import {toast} from "sonner";
import {Task, User} from "@/lib/generated/prisma";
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

type CreateOrEditTaskParams =  Task & { tags?: string[], createdBy?: User, assignedTo?: User | null }

export function useCreateOrEditTask( taskEdit?: CreateOrEditTaskParams, isOpen?: boolean) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tags, setTags] = useState<string[]>(taskEdit?.tags || []);
    const [tag, setTag] = useState<string>("");
    const [assignedToId, setAssignedToId] = useState<string | null>(taskEdit?.assignedTo?.id || null);
    const [status, setStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE">(taskEdit?.status || "TODO");
    const { users } = useGetAllUsers()
    const [openModal, setOpenModal] = useState<boolean>(!!isOpen)

    const [formData, setFormData] = useState<Omit<CreateTaskInput, "assignedToId" | "tags" | "status">>({
        title: taskEdit?.title || "",
        description: taskEdit?.description || "",
        dueDate: String(taskEdit?.dueDate) || ""
    });

    const router = useRouter();

    // Update setOpenModal when isOpen changes
    useEffect(() => {
        setOpenModal(!!isOpen);
    }, [isOpen, taskEdit]);

    // Reset form data when taskEdit changes
    useEffect(() => {
        debugger;
        // Set form data when taskEdit changes
        if (taskEdit) {
            setTags(taskEdit.tags || []);
            setTag("");
            setAssignedToId(taskEdit.assignedTo?.id || null);
            setStatus(taskEdit.status);
            setFormData({
                title: taskEdit.title,
                description: taskEdit.description,
                dueDate: new Date(taskEdit.dueDate).toISOString().split("T")[0],
            });
        } else {
            // Reset when no taskEdit (creating)
            setTags([]);
            setTag("");
            setAssignedToId(null);
            setStatus("TODO");
            setFormData({ title: "", description: "", dueDate: "" });
        }
    }, [taskEdit]);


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
        debugger;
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
            // Change the URL and method based on whether we're creating a new task or editing an existing one
            const URL = taskEdit?.id ? `/api/tasks/${taskEdit?.id}` : "/api/tasks";

            // Change the method based on whether we're creating a new task or editing an existing one
            const method = taskEdit?.id ? "PUT" : "POST";

            const response = await fetch(URL, {
                method: method,
                body: formDataPayload,
            })

            if (!response.ok) {
                const errorData = await response.json();
                setError(errorData.error || (taskEdit?.id ?
                    "Failed to update task. Please try again later." :
                        "Failed to create task. Please try again later."));
                return;
            }

            // Clear form data on successful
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

            // Close the modal
            setOpenModal(false);

            // Refetch the tasks list
            router.refresh();

            // Show success message or perform any additional actions
            taskEdit?.id ? toast.warning(`Task:${task.title} updated successfully!`, {
                duration: 5000,
            }) : toast.success(`Task:${task.title} created successfully!`, {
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
        users, // list of users for assignment,
        openModal, setOpenModal
    }
}