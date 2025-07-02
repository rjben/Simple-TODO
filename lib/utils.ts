import {clsx, type ClassValue} from "clsx"
import {twMerge} from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/**
 * Take the first letters of each word in a string and return them as a string.
 * Maximum of 2 letters returned.
 * @param str
 * @returns {string} The first letters of each word in the string, joined together and converted to uppercase.
 */
export function takeFirstLetters(str: string): string {
    return str.split(' ').map(e => e[0]).slice(0, 2).join('').toUpperCase();
}

/**
 * Format a date to a more readable format.
 * @param date
 * @returns {string} The formatted date string.
 */
export function formatDueDate(date: string | Date): string {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    };
    return new Date(date).toLocaleDateString(undefined, options);
}

/**
 * Check if a task is overdue based on its due date.
 * @param dueDate - The due date of the task, can be a string or Date object.
 * @returns {boolean} True if the task is overdue, false otherwise.
 */
export function isOverdue(dueDate: string | Date): boolean {
    const now = new Date();
    const taskDueDate = new Date(dueDate);
    return taskDueDate < now;
}