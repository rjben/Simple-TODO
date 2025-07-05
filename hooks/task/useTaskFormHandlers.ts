import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TaskSchema } from "@/lib/zod/task-schema";
import {CreateTaskInput} from "@/hooks/task/useCreateOrEditTask.types";
import {UseTaskFormHandlersProps} from "@/hooks/task/useTaskFormHandlers.types";
import * as React from "react";

export function useTaskFormHandlers({
                                        taskEdit,
                                        formData,
                                        setFormData,
                                        assignedToId,
                                        tags,
                                        setTags,
                                        setTag,
                                        setError,
                                        status,
                                        setIsLoading,
                                        onSuccess,
                                        onError,
                                        setFiles,
                                        files
                                    }: UseTaskFormHandlersProps) {
    const router = useRouter();

    // Add a new tag to the list
    const addTags = (tag: string) => {
        if (tag.trim() !== "" && !tags.includes(tag)) {
            setTags([...tags, tag]);
            setTag(""); // Clear the input after adding
        }
    }
    // Remove a specific tag
    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(t => t !== tagToRemove));
    };

    // Handle field change
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setFormData({
            ...formData,
            [id]: value
        });
    };

    // Submit handler: validate and send task
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const payload: CreateTaskInput = {
            ...formData,
            dueDate: new Date(formData.dueDate).toISOString(),
            tags,
            assignedToId: assignedToId || undefined,
            status
        };

        try {
            const parsed = await TaskSchema.omit({ createdById: true }).parseAsync(payload);

            const formDataPayload = new FormData();
            formDataPayload.append("title", parsed.title);
            formDataPayload.append("description", parsed.description);
            formDataPayload.append("dueDate", parsed.dueDate);
            formDataPayload.append("status", parsed.status || "TODO");
            if(files && files.length > 0) {
                // Append files to the FormData
                for (const file of files) {
                    formDataPayload.append("attachments", file);
                }
            }

            if (assignedToId) formDataPayload.append("assignedTo", assignedToId);
            formDataPayload.append("tags", JSON.stringify(tags));

            const URL = taskEdit?.id ? `/api/tasks/${taskEdit.id}` : "/api/tasks";
            const method = taskEdit?.id ? "PUT" : "POST";

            const response = await fetch(URL, {
                method,
                body: formDataPayload
            });

            if (!response.ok) {
                const errorData = await response.json();
                setError(errorData.error || "Task save failed.");
                return;
            }

            const task = await response.json();
            router.refresh();

            toast.success(`Task ${task.title} ${taskEdit ? "updated" : "created"} successfully!`, { duration: 5000 });
            if(onSuccess) onSuccess();
        } catch (error) {
            console.error(error);
            setError("Failed to create task. Please try again later.");

            if (onError) onError("An unexpected error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    const onFileValidate = React.useCallback(
        (file: File): string | null => {
            // Validate max files
            if (files && files.length >= 2) {
                return "You can only upload up to 2 files";
            }

            // Validate file type (only images and all type of document)
            const validTypes = [
                "image/jpeg",
                "image/png",
                "image/gif",
                "application/pdf",
                "text/plain",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            ];

            if (!validTypes.includes(file.type)) {
                return "Only images (JPEG, PNG, GIF) and documents PDF are allowed";
            }


            // Validate file size (max 2MB)
            const MAX_SIZE = 5 * 1024 * 1024; // 5MB
            if (file.size > MAX_SIZE) {
                return `File size must be less than ${MAX_SIZE / (1024 * 1024)}MB`;
            }

            debugger;

            return null;
        },
        [files],
    );

    const onFileReject = React.useCallback((file: File, message: string) => {
        toast(message, {
            description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" has been rejected`,
        });
    }, []);

    return {
        handleSubmit,
        handleChange,
        addTags,
        removeTag,
        files,
        setFiles,
        onFileValidate,
        onFileReject,
    };
}
