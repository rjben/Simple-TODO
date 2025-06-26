import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import Link from "next/link";

export function LoginForm() {
    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Hello!!!!</CardTitle>
                    <CardDescription>
                        Please enter your email and password
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="m@example.com"
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <div className="flex items-center">
                                        <Label htmlFor="password">Password</Label>
                                        <span
                                            className="ml-auto text-sm underline-offset-4 hover:underline"
                                        >
                                            <Link href={"/authentification/login/forgot-password"}>
                                                Forgot your password?
                                            </Link>
                                        </span>
                                    </div>
                                    <Input id="password" type="password" required/>
                                </div>
                                <Button type="submit" className="w-full">
                                    Login
                                </Button>
                            </div>
                            <div className="text-center text-sm">
                                Don&apos;t have an account?{" "}
                                <Link href={"/authentification/register"}>
                                    <span className="underline underline-offset-4">
                                        Sign up
                                    </span>
                                </Link>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
