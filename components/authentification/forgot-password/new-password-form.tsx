"use client";

import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardFooter, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {useNewPasswordForm} from "@/hooks/auth/useNewPasswordForm";
import {Alert} from "@/components/ui/alert";

export type NewPasswordFormProps = {
    token: string
}

export function NewPasswordForm({token}: NewPasswordFormProps) {

    const { formData, handleChange, handleSubmit, isLoading, error } = useNewPasswordForm({ token });

    const disabledConfirmButton = isLoading || !formData.password || formData.password !== formData.confirmPassword;

    return (
        <div className={"flex flex-col gap-6"}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">Enter your new password</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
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

                                <Button type="submit" className="w-full" disabled={disabledConfirmButton}>
                                    Confirm
                                </Button>
                            </div>
                        </div>
                    </form>
                </CardContent>
                { error && (
                    <CardFooter>
                        <Alert variant="destructive" className="m-4">
                            {error}
                        </Alert>
                    </CardFooter>
                )}
            </Card>
        </div>
    )
}

