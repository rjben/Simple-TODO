import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/auth-signIn";
import {TaskSchema} from "@/lib/zod/task-schema";
import {prisma} from "@/lib/prisma";
import {sendAssignedTaskNotification} from "@/lib/tasks/send-assigned-task-notification";
import path from "path";
import { writeFile } from "fs/promises";

// Create a new task
export const POST = auth(async (req) => {

    // Verify if the user is authenticated
    if (!req?.auth?.user) {
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }

    // Find the authenticated user by its mail
    const userAuthenticated = await prisma.user.findUnique({
        where: {email: req.auth.user.email!},
        select: {id: true, name: true, email: true},
    });

    let parsed;

    // Get the form data from the request
    const formDataPayload = await req.formData();

    try {
        
        parsed = await TaskSchema.parseAsync({
            title: formDataPayload.get("title") as string,
            description: formDataPayload.get("description") as string,
            dueDate: formDataPayload.get("dueDate") as string, // Expecting yyyy-mm-dd format
            status: formDataPayload.get("status") as "TODO" | "IN_PROGRESS" | "DONE",
            assignedToId: formDataPayload.get("assignedTo") as string | null, // Expecting a user ID or null
            tags: JSON.parse(formDataPayload.get("tags") as string) || [], // Expecting an array of tag names,
            createdById: userAuthenticated?.id // The authenticated user's ID
        });
    } catch (error) {
        console.error("Error parsing task data:", error);
        return NextResponse.json({error: "Invalid task data"}, {status: 400});
    }

    // Extract the task data from the parsed body
    const {
        title,
        description,
        dueDate,
        status,
        assignedToId,
        tags,
        createdById
    } = parsed;

    // Handle file uploads
    const { uploadedFiles } = await handleFileUploads(formDataPayload);

    try {
        // Create the task in the database
        const task = await prisma.task.create({
            data: {
                title,
                description,
                dueDate,
                status,
                assignedToId,
                tags: {
                    // Code to avoid duplicate tags
                    connectOrCreate: tags?.map(name => ({
                        where: {name},
                        create: {name}
                    }))
                },
                createdById,
                attachment: {
                    create: uploadedFiles,
                },
            },
            include: {
                assignedTo: true, // Include the user assigned to the task
                tags: true, // Include the tags associated with the task
            },
        });

        // Send the task to associated users
        if (task?.assignedTo?.id && userAuthenticated?.name && task.title) {
            await sendAssignedTaskNotification(task.assignedTo, userAuthenticated.name, task.title)
        }

        return NextResponse.json(task, {status: 201});
    } catch (error) {
        console.error("Error creating task:", error);
        return NextResponse.json({error: "Failed to create task. Please try again later."}, {status: 500});
    }
});


// Handle file uploads
async function handleFileUploads(formData: FormData) {

    // Get all files from the form data
    const files = formData.getAll('attachments') as File[];
    const uploadedFiles: {
        name: string;
        url: string;
        size: number;
        type: string;
    }[] = [];


    // Loop through each file and save it to the uploads directory
    for (const file of files) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}`;
        const filePath = path.join(process.cwd(), "public/uploads", filename);

        // Add limits size
        if (buffer.length > 5 * 1024 * 1024) { // Limit to 5MB
            throw new Error("File size exceeds the limit of 5MB");
        }

        // Write the file to the uploads directory
        await writeFile(filePath, buffer);

        uploadedFiles.push({
            name: file.name,
            url: `/uploads/${filename}`,
            size: file.size,
            type: file.type
        });
    }

    return { uploadedFiles };
}