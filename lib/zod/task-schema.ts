import {z, object, string} from "zod";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {array} from "zod";

// Task schema for creating and updating tasks
export const TaskSchema = object({
    id: string().optional(), // Required for updates, deletes optional for creation
    title: string({required_error: ERROR_MESSAGES.TITLE_REQUIRED})
        .max(100, ERROR_MESSAGES.TITLE_MAX_LENGTH),
    description: string({required_error: ERROR_MESSAGES.DESCRIPTION_REQUIRED}),
    dueDate: string({required_error: ERROR_MESSAGES.DUE_DATE_REQUIRED}).datetime(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
    assignedToId: string().optional().nullable(),
    createdById: string({ required_error: ERROR_MESSAGES.CREATED_BY_REQUIRED }),
    tags: array(string()).optional(), // array of tag IDs
})