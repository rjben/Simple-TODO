import {useState} from "react";
import {z} from "zod";
import {useRouter} from "next/navigation";
import {signUpSchema} from "@/lib/zod/signUp-schema";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {toast} from "sonner";
import {NewPasswordFormProps} from "@/components/authentification/forgot-password/new-password-form";

export const useNewPasswordForm = ({ token }: NewPasswordFormProps) => {

    // Create a recovery zod schema based on the signUpSchema
    const newPasswordSchema = signUpSchema.pick({ password: true, confirmPassword: true })

    const [formData, setFormData] = useState<z.infer<typeof newPasswordSchema>>({
        password: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter();

    const redirectTo = '/authentification/login';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (error) setError(''); // Clear error on input change
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError('');

        try {
            const { password } = await newPasswordSchema.parseAsync(formData);

            const response: Response = await fetch("/api/auth/forgot-password/new-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password, token }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.error) {
                    setError(errorData.error);
                } else {
                    setError(ERROR_MESSAGES.UNKNOW_ERROR);
                }
            } else {
                // redirect to login page if password is updated successfully
                router.push(redirectTo);

                // Show success message and invite user to login
                toast.success("Your password has been updated successfully. You can now use it.", {
                    duration: 5000,
                });
            }

        } catch (error) {
            if (error instanceof z.ZodError) {
                // Handle validation errors
                setError(error.errors.map(err => err.message).join(', '));
                setIsLoading(false);
                return;
            }
        } finally {
            setIsLoading(false)
        }
    }

    return {
        formData,
        handleChange,
        handleSubmit,
        error,
        isLoading
    }
}