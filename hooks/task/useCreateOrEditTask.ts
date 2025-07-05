import { useState } from "react";
import { useTaskFormState } from "./useTaskFormState";
import { useTaskFormHandlers } from "./useTaskFormHandlers";
import { Task, User } from "@/lib/generated/prisma";

export function useCreateOrEditTask(
    taskEdit?: Task & { tags?: string[], createdBy?: User, assignedTo?: User | null },
    isOpen?: boolean,
    onSuccess?: () => void,
) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Manage all form-related state
    const {
        tags, setTags, tag, setTag,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, setFormData,
        users,
        files, setFiles
    } = useTaskFormState(taskEdit);

    // Handle all form-related logic
    const {
        handleSubmit,
        handleChange,
        addTags,
        removeTag,
        onFileValidate,
        onFileReject
    } = useTaskFormHandlers({
        files,
        setFiles,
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
        status,
        onSuccess
    });

    return {
        isLoading,
        error, // loading and error states
        tags, setTags, tag, setTag, // tag management
        addTags, removeTag, // functions to add and remove tags
        assignedToId, setAssignedToId, // assigned user management
        status, setStatus, // status management
        formData, handleChange, handleSubmit, // form data and handlers
        users, // list of users for assignment,
        files, setFiles, onFileValidate, onFileReject// file management
    };
}
