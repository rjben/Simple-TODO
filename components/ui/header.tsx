import Link from "next/link";
import {ListTodo} from "lucide-react";
import {UserInfo} from "@/components/ui/userInfo";
import {auth} from "@/lib/auth/auth-signIn";
import {User} from "@/lib/generated/prisma";
import {ThemeToogle} from "@/components/ui/themeToogle";

export async function Header() {

    const session = await auth();
    const user = session?.user as User;

    return (
        <header className="flex h-20 w-full shrink-0 items-center px-4">
            <Link href="#" className="mr-6 lg:flex">
                <ListTodo/>
                <span className="sr-only">TODO-APP</span>
            </Link>
            <div className="ml-auto flex gap-2 items-center justify-center">
                <ThemeToogle/>
                <UserInfo user={{
                    email: user?.email || "",
                    name: user?.name || ""
                }}/>
            </div>
        </header>
    )
}