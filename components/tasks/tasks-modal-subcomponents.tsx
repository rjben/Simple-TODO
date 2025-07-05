import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Avatar, AvatarFallback} from "@/components/ui/avatar";
import {takeFirstLetters} from "@/lib/utils";
import {Badge} from "@/components/ui/badge";
import {Plus, Upload, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import {
    FileUpload,
    FileUploadDropzone,
    FileUploadItem, FileUploadItemDelete, FileUploadItemMetadata,
    FileUploadItemPreview,
    FileUploadList, FileUploadProps,
    FileUploadTrigger
} from "@/components/ui/file-upload";
import * as React from "react";

export function TaskTitleInput({label, id, value, onChange, type = "text"}: {
    label: string;
    id: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
}) {
    return (
        <div className="grid w-full gap-3">
            <Label htmlFor={id}>{label}</Label>
            <Input
                type={type}
                id={id}
                name={id}
                value={value}
                onChange={onChange}
                placeholder={"Enter task name..."}
                required
            />
        </div>
    );
}

export function TaskDescriptionTextArea({label, id, value, onChange}: {
    label: string;
    id: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}) {
    return (
        <div className="grid w-full gap-3">
            <Label htmlFor={id}>{label}</Label>
            <Textarea
                id={id}
                name={id}
                value={value}
                onChange={onChange}
                placeholder={"Enter task description..."}
                required
            />
        </div>
    );
}

export function TaskStatusSelect({label, value, onChange, options}: {
    label: string;
    value: string;
    onChange: (val: "TODO" | "IN_PROGRESS" | "DONE") => void;
    options: { value: string; label: string }[];
}) {
    return (
        <SelectInputField<"TODO" | "IN_PROGRESS" | "DONE">
            label={label}
            value={value}
            onChange={onChange}
            options={options}/>
    );
}

export function UserSelect({users, selectedUserId, onChange}: {
    users: { id: string; name: string; email: string }[];
    selectedUserId: string | null;
    onChange: (val: string) => void;
}) {
    return (
        <div className="flex flex-col w-full gap-3">
            <Label>Assigned To</Label>
            <Select value={selectedUserId || ""} onValueChange={onChange}>
                <SelectTrigger className="w-full h-12">
                    <SelectValue placeholder="Select the assigned user"/>
                </SelectTrigger>
                <SelectContent>
                    {users.map(({id, name, email}) => (
                        <SelectItem key={id} value={id}>
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarFallback>{takeFirstLetters(name)}</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left leading-tight">
                                    <span className="truncate font-medium">{name}</span>
                                    <span className="truncate text-xs">{email}</span>
                                </div>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

export function TagInputList({tags, tag, onChange, onAddTag, onRemoveTag}: {
    tags: string[];
    tag: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onAddTag: (tag: string) => void;
    onRemoveTag: (tag: string) => void;
}) {

    return (
        <div className="grid w-full gap-3">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex gap-1 flex-wrap">
                {tags.map((t, index) => (
                    <Badge key={index} variant="secondary" className="bg-purple-300 text-purple-800">
                        {t} <X className="ml-1.5 size-3 cursor-pointer" onClick={() => onRemoveTag(t)}/>
                    </Badge>
                ))}
            </div>
            <div className="flex flex-col md:flex-row gap-2">
                <Input
                    type="text"
                    id="tags"
                    placeholder="Add a tag..."
                    value={tag}
                    onChange={onChange}
                />
                <Button type="button" variant="outline" onClick={() => onAddTag(tag)} disabled={!tag.trim()}>
                    <Plus/>
                </Button>
            </div>
        </div>
    );
}

export function SelectInputField<T>({label, value, onChange, options}: {
    label: string;
    value: string;
    onResetAllFilters?: () => void;
    onChange: (val: T) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="flex flex-col w-full gap-3">
            <div className="flex items-center">
                <Label>{label}</Label>
            </div>
            <Select value={value} onValueChange={(val) => onChange(val as T)}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder={label}/>
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}


export function FileUploadInput(props: FileUploadProps) {
    return (
        <FileUpload
            { ...props }
            accept=".pdf,.txt,.docx,.jpeg,.jpg,.png,.gif,
                                        application/pdf,
                                        text/plain,
                                        application/vnd.openxmlformats-officedocument.wordprocessingml.document,
                                        image/jpeg,
                                        image/png,
                                        image/gif"
            maxFiles={2}
            className="w-full max-w-md"
            multiple
        >
            <FileUploadDropzone>
                <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center justify-center rounded-full border p-2.5">
                        <Upload className="size-6 text-muted-foreground" />
                    </div>
                    <p className="font-medium text-sm">Drag & drop files here</p>
                    <p className="text-muted-foreground text-xs">
                        Or click to browse (max 2 files)
                    </p>
                </div>
                <FileUploadTrigger asChild>
                    <Button variant="outline" size="sm" className="mt-2 w-fit">
                        Browse files
                    </Button>
                </FileUploadTrigger>
            </FileUploadDropzone>
            <FileUploadList>
                {props.value && props.value.map((file) => (
                    <FileUploadItem key={file.name} value={file}>
                        <FileUploadItemPreview />
                        <FileUploadItemMetadata />
                        <FileUploadItemDelete asChild>
                            <Button variant="ghost" size="icon" className="size-7">
                                <X />
                            </Button>
                        </FileUploadItemDelete>
                    </FileUploadItem>
                ))}
            </FileUploadList>
        </FileUpload>
    )
}