import { useEffect, useState } from "react";
import { Task, User } from "@/lib/generated/prisma";
import { useGetAllUsers } from "@/hooks/auth/useGetAllUsers";
import {CreateTaskInput} from "@/hooks/task/useCreateOrEditTask.types";

export function useTaskFormState(
    taskEdit?: Task & { tags?: string[], assignedTo?: User | null },
    isOpen?: boolean
) {
    // Manage tag input and list
    const [tags, setTags] = useState<string[]>(taskEdit?.tags || []);
    const [tag, setTag] = useState<string>("");

    // Manage status and assignment
    const [status, setStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE">(taskEdit?.status || "TODO");
    const [assignedToId, setAssignedToId] = useState<string | null>(taskEdit?.assignedTo?.id || null);
    const [openModal, setOpenModal] = useState<boolean>(!!isOpen);

    // Initialize form fields
    const [formData, setFormData] = useState<Omit<CreateTaskInput, "assignedToId" | "tags" | "status">>({
        title: taskEdit?.title || "",
        description: taskEdit?.description || "",
        dueDate: taskEdit?.dueDate ? new Date(taskEdit.dueDate).toISOString().split("T")[0] : "",
    });

    // Fetch all users for assignment dropdown
    const { users } = useGetAllUsers();

    // Sync modal open state with prop
    useEffect(() => {
        setOpenModal(!!isOpen);
    }, [isOpen, taskEdit]);

    // Reset form data when editing a task
    useEffect(() => {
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
            // Reset when creating a new task
            setTags([]);
            setTag("");
            setAssignedToId(null);
            setStatus("TODO");
            setFormData({ title: "", description: "", dueDate: "" });
        }
    }, [taskEdit]);

    return {
        tags, setTags, tag, setTag,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, setFormData,
        openModal, setOpenModal,
        users
    };
}
