/**
 * Generates a verification token and its expiration date.
 * @param hours - The number of hours until the token expires. Default is 24 hours.
 * @param hours
 *
 * @returns {Object} An object containing the generated token and its expiration date.
 */
export const generateToken = (hours: number = 24): { token: string, expires: Date } => {
    // Create a new verification token
    const token = crypto.randomUUID()
    const expires = new Date(Date.now() + hours * 60 * 60 * 1000) // 24h
    return {token, expires};
}