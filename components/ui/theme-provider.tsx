"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import {useEffect} from "react";

export function ThemeProvider({
                                  children,
                                  ...props
                              }: React.ComponentProps<typeof NextThemesProvider>) {

    // Load the selected theme from localStorage
    useEffect(() => {
        const savedTheme = localStorage.getItem("theme")
        if (savedTheme) {
            props.defaultTheme = savedTheme
        }
    }, [props])

    return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}