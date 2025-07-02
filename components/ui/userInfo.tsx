"use client"

import {
    LogOut,
} from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {Avatar, AvatarFallback,} from "@/components/ui/avatar";
import {User} from "@/lib/generated/prisma";
import {takeFirstLetters} from "@/lib/utils";
import {signOut} from "next-auth/react";

type NavUserProps = {
    user: Pick<User, "email" | "name">
}

export function UserInfo({
                             user: {
                                email,
                                name
                            }
                        }: NavUserProps) {

    // Logout
    const handleLogout =  () => {
        signOut({
            redirectTo: "/authentification/login"
        });
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
                <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm hover:bg-gray-100 rounded-lg">
                        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                            <Avatar className="h-8 w-8 rounded-lg">
                                <AvatarFallback
                                    className="rounded-lg">{takeFirstLetters(name)}</AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium ">{name}</span>
                                <span className="truncate text-xs">{email}</span>
                            </div>
                        </div>
                    </div>
                </DropdownMenuLabel>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                align="end"
                sideOffset={4}
            >
                <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <Avatar className="h-8 w-8 rounded-lg">
                            <AvatarFallback
                                className="rounded-lg">{takeFirstLetters(name)}</AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                            <span className="truncate font-medium">{name}</span>
                            <span className="truncate text-xs">{email}</span>
                        </div>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator/>
                <DropdownMenuItem onClick={handleLogout}>
                    <LogOut/>
                    Log out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
