import {Button} from "@/components/ui/button"
import {
    Card,
    CardContent, CardDescription, CardHeader, CardTitle
} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"

export function RegisterForm() {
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
                    <form>
                        <div className="grid gap-6">
                            <div className="grid gap-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="email">Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="John Doe"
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
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        name="mainPassword"
                                        required/>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password">Confirm your password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        name="confirmPassword"
                                        required/>
                                </div>
                                <Button type="submit" className="w-full">
                                    Sign Up
                                </Button>
                            </div>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
