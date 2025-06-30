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