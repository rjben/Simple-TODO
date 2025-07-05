"use client";

import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {useRecoveryPasswordForm} from "@/hooks/auth/useRecoveryPasswordForm";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {Alert, AlertDescription} from "@/components/ui/alert";
import {ButtonWithLoader} from "@/components/ui/ButtonWithLoader";

export function ForgotPasswordForm() {

    const { formData, handleChange, handleSubmit, isLoading, error } = useRecoveryPasswordForm();

    const isEmailDoesNotExist = error === ERROR_MESSAGES.USER_NOT_FOUND;

    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Password recovery</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="m@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={isEmailDoesNotExist ? "border-red-500 focus:ring-red-500" : ""}
                                        required
                                    />
                                    {
                                        isEmailDoesNotExist && (
                                            <Alert variant="destructive" className="mt-2 border-0 p-0 m-0">
                                                <AlertDescription>{"This email doesn't exist"}</AlertDescription>
                                            </Alert>
                                        )
                                    }
                                </div>

                                <ButtonWithLoader type="submit" className="w-full" loading={isLoading}>
                                    Confirm
                                </ButtonWithLoader>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

