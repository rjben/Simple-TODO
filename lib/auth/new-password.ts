import {verifyToken} from "@/lib/auth/auth-verifyToken";
import {ERROR_MESSAGES} from "@/lib/const/error";

/**
 * Update the new password in the database
 * @param token
 * @param password
 *
 * @returns {Promise<boolean>} Returns true if the password was successfully reset.
 */
export async function newPassword( {token, password}: { token: string, password: string }): Promise<boolean> {

    try {
        // Verify the token and reset the password
        await verifyToken(token, { verificationType: "passwordReset", newPassword: password });
        return true;
    } catch (error) {
        console.error("Error resetting password:", error);
        throw new Error(ERROR_MESSAGES.FAILED_PASSWORD_RESET);
    }
}