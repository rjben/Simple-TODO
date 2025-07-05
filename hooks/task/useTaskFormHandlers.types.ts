import {CreateTaskInput} from "@/hooks/task/useCreateOrEditTask.types";
import {Task} from "@/lib/generated/prisma";

type TypeFormData = Omit<CreateTaskInput, "status" | "assignedToId" | "tags">;

// Form logic handler props
export type UseTaskFormHandlersProps = {
    taskEdit?: Task;
    formData: TypeFormData;
    setFormData: (data: TypeFormData) => void;
    assignedToId: string | null;
    tags: string[];
    setTags: (tags: string[]) => void;
    setTag: (tag: string) => void;
    status: "TODO" | "IN_PROGRESS" | "DONE";
    setStatus: (status: "TODO" | "IN_PROGRESS" | "DONE") => void;
    setAssignedToId: (id: string | null) => void;
    setError: (error: string | null) => void;
    setIsLoading: (b: boolean) => void;
    onSuccess?: () => void;
    onError?: (error: string) => void;
    files?: File[];
    setFiles?: (files: File[]) => void;
};