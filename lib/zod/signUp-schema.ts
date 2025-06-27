import { object, string } from "zod"
import {ERROR_MESSAGES} from "@/lib/const/error";

export const signUpSchema = object({
    username: string({ required_error: ERROR_MESSAGES.USERNAME_REQUIRED })
        .min(1, ERROR_MESSAGES.USERNAME_REQUIRED),
    password: string({ required_error: ERROR_MESSAGES.PASSWORD_REQUIRED })
        .min(1, ERROR_MESSAGES.PASSWORD_REQUIRED)
        .min(8, ERROR_MESSAGES.PASSWORD_MIN)
        .max(32, ERROR_MESSAGES.PASSWORD_MAX),
    confirmPassword: string({ required_error: ERROR_MESSAGES.PASSWORD_REQUIRED })
        .min(1, ERROR_MESSAGES.PASSWORD_REQUIRED)
        .min(8, ERROR_MESSAGES.PASSWORD_MIN)
        .max(32, ERROR_MESSAGES.PASSWORD_MAX),
    email: string({ required_error: ERROR_MESSAGES.EMAIL_REQUIRED })
        .email(),
    name: string({ required_error: ERROR_MESSAGES.NAME_REQUIRED })
})