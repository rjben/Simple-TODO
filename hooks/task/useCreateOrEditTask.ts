import { useState } from "react";
import { useTaskFormState } from "./useTaskFormState";
import { useTaskFormHandlers } from "./useTaskFormHandlers";
import { Task, User } from "@/lib/generated/prisma";

export function useCreateOrEditTask(
    taskEdit?: Task & { tags?: string[], createdBy?: User, assignedTo?: User | null },
    isOpen?: boolean
) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Manage all form-related state
    const {
        tags, setTags, tag, setTag,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, setFormData,
        openModal, setOpenModal,
        users
    } = useTaskFormState(taskEdit, isOpen);

    // Handle all form-related logic
    const {
        handleSubmit,
        handleChange,
        addTags,
        removeTag
    } = useTaskFormHandlers({
        taskEdit,
        formData,
        setFormData,
        assignedToId,
        tags,
        setTags,
        setTag,
        setStatus,
        setAssignedToId,
        setError,
        setIsLoading,
        setOpenModal,
        status
    });

    return {
        isLoading,
        error, // loading and error states
        tags, setTags, tag, setTag, // tag management
        addTags, removeTag, // functions to add and remove tags
        assignedToId, setAssignedToId, // assigned user management
        status, setStatus, // status management
        formData, handleChange, handleSubmit, // form data and handlers
        users, // list of users for assignment
        openModal, setOpenModal // modal control
    };
}
