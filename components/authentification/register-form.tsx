"use client";

import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {useRegisterForm} from "@/hooks/auth/useRegisterForm";
import {Alert, AlertDescription } from "@/components/ui/alert";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {ButtonWithLoader} from "@/components/ui/ButtonWithLoader";

export function RegisterForm() {

    const {formData, handleChange, isLoading, error, handleSubmit} = useRegisterForm();

    const disableSignUpButton = isLoading || Object.values(formData).some(value => !value)
        || formData.password !== formData.confirmPassword;

    const isUsernameAlreadyExist = error === ERROR_MESSAGES.USER_ALREADY_EXISTS;
    const isEmailAlreadyUsed = error === ERROR_MESSAGES.EMAIL_ALREADY_USED;

    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Welcome!</CardTitle>
                    <CardDescription>
                        Let's get you set up with a new account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="m@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={isEmailAlreadyUsed ? "border-red-500 focus:ring-red-500" : ""}
                                        required
                                    />
                                    {
                                        isEmailAlreadyUsed && (
                                            <Alert variant="destructive" className="mt-2 border-0 p-0 m-0">
                                                <AlertDescription>{"This email is already used"}</AlertDescription>
                                            </Alert>
                                        )
                                    }
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Username</Label>
                                    <Input
                                        id="username"
                                        name="username"
                                        type="text"
                                        placeholder="johndoe"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className={isUsernameAlreadyExist ? "border-red-500 focus:ring-red-500" : ""}
                                        required
                                    />
                                    {
                                        isUsernameAlreadyExist && (
                                            <Alert variant="destructive" className="mt-2 border-0 p-0 m-0">
                                                <AlertDescription>{"This username is already exist"}</AlertDescription>
                                            </Alert>
                                        )
                                    }
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        name="password"
                                        minLength={8}
                                        maxLength={32}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required/>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Confirm your password</Label>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        name="confirmPassword"
                                        minLength={8}
                                        maxLength={32}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required/>
                                </div>
                                <ButtonWithLoader type="submit" className="w-full" disabled={disableSignUpButton} loading={isLoading}>
                                    Sign Up
                                </ButtonWithLoader>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
