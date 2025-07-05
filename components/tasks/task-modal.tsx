"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";

import { useCreateOrEditTask } from "@/hooks/task/useCreateOrEditTask";
import { Task } from "@/lib/generated/prisma";
import {
    FileUploadInput,
    TagInputList,
    TaskDescriptionTextArea,
    TaskStatusSelect,
    TaskTitleInput,
    UserSelect
} from "@/components/tasks/tasks-modal-subcomponents";
import {ButtonWithLoader} from "@/components/ui/ButtonWithLoader";
import * as React from "react";

type TaskModalProps = {
    task?: Task;
    modalType: "create" | "edit";
    isOpen: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    onSuccess?: () => void;
};

export default function TaskModal({ isOpen, task, modalType, onOpenChange, onSuccess }: TaskModalProps) {
    const {
        isLoading,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, handleChange, handleSubmit,
        tag, setTag, removeTag, addTags, tags,
        users,
        files, setFiles, onFileValidate, onFileReject
    } = useCreateOrEditTask(task, isOpen, onSuccess);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className={"overflow-auto max-h-[100vh]"}>
                <DialogHeader>
                    <DialogTitle className="text-2xl">
                        {modalType === "create" ? "Create Task" : "Edit Task"}
                    </DialogTitle>

                    <form onSubmit={handleSubmit}>
                        <DialogDescription className="flex flex-col gap-6 pt-4">

                            <TaskTitleInput
                                label="Task Name *"
                                id="title"
                                value={formData.title}
                                onChange={handleChange}
                            />

                            <TaskDescriptionTextArea
                                label="Description *"
                                id="description"
                                value={formData.description}
                                onChange={handleChange}
                            />

                            <div className="flex flex-col md:flex-row gap-4">
                                <TaskStatusSelect
                                    label="Status"
                                    value={status}
                                    onChange={setStatus}
                                    options={[
                                        { value: "TODO", label: "To Do" },
                                        { value: "IN_PROGRESS", label: "In Progress" },
                                        { value: "DONE", label: "Done" }
                                    ]}
                                />

                                <TaskTitleInput
                                    label="Due Date *"
                                    id="dueDate"
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                />
                            </div>

                            <UserSelect
                                users={users}
                                selectedUserId={assignedToId}
                                onChange={setAssignedToId}
                            />

                            <TagInputList
                                tags={tags}
                                tag={tag}
                                onChange={(e) => {
                                    setTag(e.target.value);
                                }}
                                onAddTag={(tag: string) => { addTags(tag); }}
                                onRemoveTag={removeTag}
                            />

                            {modalType === "create" && <FileUploadInput
                                value={files}
                                onValueChange={setFiles}
                                onFileValidate={onFileValidate}
                                onFileReject={onFileReject}
                            />}

                            <ButtonWithLoader type="submit" className="w-full" loading={isLoading}>
                                {modalType === "create" ? "Create Task" : "Update Task"}
                            </ButtonWithLoader>
                        </DialogDescription>
                    </form>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}