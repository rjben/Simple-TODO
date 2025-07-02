"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import {Plus, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Badge} from "@/components/ui/badge";
import {useCreateOrEditTask} from "@/hooks/task/useCreateOrEditTask";
import {Avatar, AvatarFallback} from "@/components/ui/avatar";
import {takeFirstLetters} from "@/lib/utils";
import {Task} from "@/lib/generated/prisma";
import {useEffect} from "react";

type TaskModalProps = {
    task?: Task,
    modalType: "create" | "edit",
    isOpen: boolean
}

export default function TaskModal({
                                      isOpen,
                                      task,
                                      modalType
                                  }: TaskModalProps) {

    const {
        openModal, setOpenModal,
        status, setStatus,
        assignedToId, setAssignedToId,
        formData, handleChange, handleSubmit,
        tag, setTag, removeTag, addTags, tags,
        users
    } = useCreateOrEditTask(task, isOpen);

    return (
        <Dialog open={openModal} onOpenChange={setOpenModal}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle
                        className={"text-2xl"}>{modalType === "create" ? "Create Task" : "Edit Task"}</DialogTitle>
                    <form onSubmit={handleSubmit}>
                        <DialogDescription className={"flex flex-col gap-6 pt-4"}>
                            <div className="grid w-full gap-3">
                                <Label htmlFor="taskName">TaskName *</Label>
                                <Input
                                    type="text"
                                    id="title"
                                    name="title"
                                    placeholder="Enter task name..."
                                    value={formData.title}
                                    onChange={handleChange}
                                    required/>
                            </div>
                            <div className="grid w-full gap-3">
                                <Label htmlFor="description">Description *</Label>
                                <Textarea
                                    placeholder="Enter task description"
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required/>
                            </div>
                            <div className={"flex flex-col md:flex-row gap-4"}>
                                <div className="flex flex-col w-full gap-3">
                                    <Label htmlFor={"status"}>Status</Label>
                                    <Select
                                        value={status}
                                        onValueChange={(value: "TODO" | "IN_PROGRESS" | "DONE") => setStatus(value)}
                                        required>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Status"/>
                                        </SelectTrigger>
                                        <SelectContent defaultValue={"TODO"}>
                                            <SelectItem value="TODO">To Do</SelectItem>
                                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                            <SelectItem value="DONE">Done</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex flex-col w-full gap-3">
                                    <Label htmlFor="status">Due Date*</Label>
                                    <Input
                                        type="date"
                                        id="dueDate"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleChange}
                                        required/>
                                </div>
                            </div>
                            <div className="flex flex-col w-full gap-3 custom-button-height">
                                <Label htmlFor={"status"}>Assigned To </Label>
                                <Select
                                    value={assignedToId || ""}
                                    onValueChange={(value) => setAssignedToId(value)}
                                    required>
                                    <SelectTrigger className="w-full h-12">
                                        <SelectValue placeholder="Select the assigned user"/>
                                    </SelectTrigger>
                                    <SelectContent defaultValue={undefined}>
                                        {
                                            users.map(({id, name, email}) => (
                                                <SelectItem key={id} value={id}>
                                                    <div
                                                        className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                                        <Avatar className="h-8 w-8 rounded-lg">
                                                            <AvatarFallback
                                                                className="rounded-lg">{takeFirstLetters(name)}</AvatarFallback>
                                                        </Avatar>
                                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                                            <span className="truncate font-medium">{name}</span>
                                                            <span className="truncate text-xs">{email}</span>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            ))
                                        }
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid w-full gap-3">
                                <Label htmlFor="tags">Tags</Label>
                                <div className="flex gap-1 flex-wrap">
                                    {tags.map((tag, index) => (
                                        <Badge
                                            key={index}
                                            variant="secondary"
                                            className="bg-purple-300 text-purple-800 accent-purple-400"
                                        >
                                            {tag} <X className={"ml-1.5 size-3"} onClick={() => removeTag(tag)}/>
                                        </Badge>
                                    ))}
                                </div>
                                <div className={"flex flex-col md:flex-row gap-2"}>
                                    <Input
                                        type="text"
                                        id="tags"
                                        placeholder="Add a tag..."
                                        value={tag}
                                        onChange={(e) => setTag(e.target.value)}
                                    />
                                    <Button type={"button"} variant={"outline"} onClick={addTags}><Plus/></Button>
                                </div>
                            </div>
                            <div className="flex w-full gap-3">
                                <Button className={"w-full"}
                                        type={"submit"}>{modalType === "create" ? "Create Task" : "Update Task"}</Button>
                            </div>
                        </DialogDescription>
                    </form>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
}