import {useState} from "react";
import {z} from "zod";
import {useRouter} from "next/navigation";
import {signUpSchema} from "@/lib/zod/signUp-schema";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {toast} from "sonner";

export const useRecoveryPasswordForm = () => {

    // Create a recovery zod schema based on the signUpSchema
    const recoverySchema = signUpSchema.pick({ email: true })

    const [formData, setFormData] = useState<z.infer<typeof recoverySchema>>({email: ""});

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
            const { email } = await recoverySchema.parseAsync(formData);

            const response: Response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.error) {
                    setError(errorData.error);
                } else {
                    setError(ERROR_MESSAGES.UNKNOW_ERROR);
                }
            } else {
                // redirect to login page if email is sent successfully
                router.push(redirectTo);

                // Show success message and invite user to check their email
                toast.warning("Please check your inbox to complete the recovery process.", {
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