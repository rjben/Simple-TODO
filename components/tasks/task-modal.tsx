"use client";

import { useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { useCreateOrEditTask } from "@/hooks/task/useCreateOrEditTask";
import { Task } from "@/lib/generated/prisma";
import {
    TagInputList,
    TaskDescriptionTextArea,
    TaskStatusSelect,
    TaskTitleInput,
    UserSelect
} from "@/components/tasks/tasks-modal-subcomponents";

type TaskModalProps = {
    task?: Task;
    modalType: "create" | "edit";
    isOpen: boolean;
};

export default function TaskModal({ isOpen, task, modalType }: TaskModalProps) {
    const {
        openModal, setOpenModal,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, handleChange, handleSubmit,
        tag, setTag, removeTag, addTags, tags,
        users
    } = useCreateOrEditTask(task, isOpen);

    useEffect(() => {
        setOpenModal(isOpen);
    }, [isOpen]);

    return (
        <Dialog open={openModal} onOpenChange={setOpenModal}>
            <DialogContent>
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

                            <Button type="submit" className="w-full">
                                {modalType === "create" ? "Create Task" : "Update Task"}
                            </Button>
                        </DialogDescription>
                    </form>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}