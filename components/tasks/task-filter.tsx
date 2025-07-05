"use client";

import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";
import {SelectInputField, TaskStatusSelect, UserSelect} from "@/components/tasks/tasks-modal-subcomponents";
import {useEffect, useState} from "react";
import {useGetAllUsers} from "@/hooks/auth/useGetAllUsers";
import {useRouter, useSearchParams} from "next/navigation";
import {Button} from "@/components/ui/button";
import {ArrowDownNarrowWide, ArrowUpNarrowWide, TimerResetIcon} from "lucide-react";
import {Label} from "@/components/ui/label";
import {Input} from "@/components/ui/input";
import {useDebounce} from "use-debounce";

export default function TaskFilter() {
    const [status, setStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE" | "ALL">("ALL");
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [orderBy, setOrderBy] = useState<"dueDate" | "title" | "status">("dueDate");
    const [orderDirection, setOrderDirection] = useState<"asc" | "desc">("asc");
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm] = useDebounce(searchTerm, 300); // Debounce search term input
    const {users} = useGetAllUsers();

    const router = useRouter();
    const searchParams = useSearchParams();


    // Take initial values from URL parameters
    useEffect(() => {
        const statusParam = searchParams.get("status");
        const userIdParam = searchParams.get("assignedToId");
        const orderByParam = searchParams.get("orderBy");
        const orderDirParam = searchParams.get("orderDirection");
        const titleParam = searchParams.get("title");

        // Set initial state based on URL parameters
        if (statusParam && ["TODO", "IN_PROGRESS", "DONE", "ALL"].includes(statusParam)) {
            setStatus(statusParam as typeof status);
        }

        // If userIdParam is not null, set the selectedUserId state
        if (userIdParam) {
            setSelectedUserId(userIdParam);
        }

        // Set orderBy and orderDirection based on URL parameters
        if (orderByParam && ["dueDate", "title", "status"].includes(orderByParam)) {
            setOrderBy(orderByParam as typeof orderBy);
        }

        // If orderDirParam is not null, set the orderDirection state
        if (orderDirParam && ["asc", "desc"].includes(orderDirParam)) {
            setOrderDirection(orderDirParam as typeof orderDirection);
        }

        // Set initial search term from URL parameter
        if (titleParam) {
            setSearchTerm(titleParam);
        }
    }, []);

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams(searchParams);

        // Update search term parameter
        if (debouncedSearchTerm) {
            params.set("title", debouncedSearchTerm);
        } else {
            params.delete("title");
        }

        // Update status parameter
        if (status === "ALL") {
            params.delete("status");
        } else {
            params.set("status", status);
        }

        // Update assigned userId parameter
        if (selectedUserId) {
            params.set("assignedToId", selectedUserId);
        } else {
            params.delete("assignedToId");
        }

        // Sort by dueDate, by title, status, or createdAt
        if (orderBy && orderDirection) {
            params.set("orderBy", orderBy);
            params.set("orderDirection", orderDirection);
        } else {
            params.delete("orderBy");
            params.delete("orderDirection");
        }

        // Navigate to new URL
        const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
        router.push(newUrl);
    }, [debouncedSearchTerm,status, selectedUserId, router, searchParams, orderBy, orderDirection]);

    // Reset all filters
    const resetAllFilters = () => {
        setStatus("ALL");
        setSelectedUserId(null);
        setSearchTerm("");

        // Reset the URL parameters
        const params = new URLSearchParams(searchParams);
        params.delete("status");
        params.delete("assignedToId");
        params.delete("searchTerm");
        router.push(`?${params.toString()}`);
    };

    return (
        <Card className="w-full">
            <CardHeader className={"flex flex-col sm:flex-row lg:sticky top-0 bg-card"}>
                <div className={"flex-auto"}>
                    <CardTitle className={"scroll-m-20 text-2xl font-bold tracking-tight text-balance"}>Filters &
                        Sort</CardTitle>
                    <CardDescription>
                        Quickly find and organize tasks by applying filters or changing the sort order.
                        <br/>
                    </CardDescription>
                    <Separator className={"w-2/4 my-3"}/>
                </div>
            </CardHeader>
            <CardContent>
                <div className={"flex flex-col gap-4"}>
                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="title">Task Title</Label>
                            <div
                                className="flex flex-row gap-1 ml-auto text-sm underline-offset-4 hover:underline cursor-pointer"
                                onClick={() => resetAllFilters()}
                            >
                                <TimerResetIcon className={"size-5"}/> Reset All Filters
                            </div>
                        </div>
                        <Input
                            id="title"
                            type="text"
                            placeholder="Search by task title"
                            name="title"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            required/>
                    </div>
                    <TaskStatusSelect
                        label={"Status"}
                        value={status}
                        onChange={setStatus}
                        options={[
                            {value: "TODO", label: "To Do"},
                            {value: "IN_PROGRESS", label: "In Progress"},
                            {value: "DONE", label: "Done"},
                            {value: "ALL", label: "All statuses"}
                        ]}
                    />
                    <UserSelect
                        users={users}
                        selectedUserId={selectedUserId}
                        onChange={setSelectedUserId}/>
                    <div className={"flex flex-row gap-1"}>
                        <SelectInputField<typeof orderBy>
                            label={"Sort By"}
                            value={orderBy}
                            onChange={setOrderBy}
                            options={[
                                {value: "dueDate", label: "Due Date"},
                                {value: "title", label: "Title"},
                                {value: "status", label: "Status"}
                            ]}/>
                        <Button variant={"ghost"}
                                className={"items-end mt-auto"}
                                onClick={() => setOrderDirection(prev => prev === "asc" ? "desc" : "asc")}>
                            {
                                orderDirection === "desc" ?
                                    (<><ArrowDownNarrowWide/>DESC </>) :
                                    (<><ArrowUpNarrowWide/>ASC </>)
                            }
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}