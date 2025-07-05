"use client";

import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardDescription, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import Link from "next/link";
import {useLoginForm} from "@/hooks/auth/useLoginForm";
import {CheckCircle, TriangleAlert} from "lucide-react";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import {useSearchParams} from "next/navigation";
import {ButtonWithLoader} from "@/components/ui/ButtonWithLoader";

export function LoginForm() {

    const {formData, handleChange, handleSubmit, isLoading, error} = useLoginForm();

    const emailVerified = useSearchParams().get("emailVerified");

    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader className="text-center">
                    {/* Change the alert color to green*/}
                    {emailVerified && (
                        <Alert className={"text-left flex gap-2 items-center success text-white bg-green-700 "}>
                            <div>
                                <CheckCircle/>
                            </div>
                            <div>
                                <AlertTitle>Email verified successfully</AlertTitle>
                                <AlertDescription>
                                    You can now log in with your credentials.
                                </AlertDescription>
                            </div>
                        </Alert>
                    )}
                    <CardTitle className="text-xl">Hello!!!!</CardTitle>
                    <CardDescription>
                        Please enter your email and password
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Username</Label>
                                    <Input
                                        id="username"
                                        type="text"
                                        placeholder="Your username"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className={error ? "border-red-500 focus:ring-red-500" : ""}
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
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="Your password"
                                        minLength={8}
                                        maxLength={32}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={error ? "border-red-500 focus:ring-red-500" : ""}
                                        required/>
                                </div>
                                <ButtonWithLoader type="submit" className="w-full" loading={isLoading}>
                                    Login
                                </ButtonWithLoader>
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
                {error && <CardFooter>
                    <Alert variant="destructive" className={"flex gap-2 items-center"}>
                        <div>
                            <TriangleAlert/>
                        </div>
                        <div>
                            <AlertTitle>Error occurred</AlertTitle>
                            <AlertDescription>
                                {error || "An unexpected error occurred. Please try again later."}
                            </AlertDescription>
                        </div>
                    </Alert>
                </CardFooter>}
            </Card>
        </div>
    )
}
