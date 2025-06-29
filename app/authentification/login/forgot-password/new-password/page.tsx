import {NewPasswordForm} from "@/components/authentification/forgot-password/new-password-form";
import {redirect} from "next/navigation";

export default function NewPasswordPage({ searchParams: { token } }: { searchParams: { token: string } }) {

    if (!token) {
        // If the token is not provided, redirect to the forgot password page
        redirect('/authentification/login/forgot-password');
    }
    return <NewPasswordForm token={token}/>
}