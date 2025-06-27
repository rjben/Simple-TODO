import {useState} from "react";
import {z} from "zod";
import {useRouter} from "next/navigation";
import {signUpSchema} from "@/lib/zod/signUp-schema";
import {ERROR_MESSAGES} from "@/lib/const/error";
import {toast} from "sonner";

export const useRegisterForm = () => {
    const [formData, setFormData] = useState<z.infer<typeof signUpSchema>>({
        username: '',
        password: '',
        email: '',
        name: '',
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
            const { username, password, email, name } = await signUpSchema.parseAsync(formData);

            const response: Response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username,
                    password,
                    email,
                    name,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                if (errorData.error) {
                    setError(errorData.error);
                } else {
                    setError(ERROR_MESSAGES.UNKNOW_ERROR);
                }
            } else {
                // Clear form data on successful registration
                setFormData({
                    username: '',
                    password: '',
                    email: '',
                    name: '',
                    confirmPassword: '',
                });

                // Registration successful, redirect to login page
                router.push(redirectTo);

                // Show success message and invite user to check their email
                toast.success("Registration successful! Please check your email for verification.", {
                    duration: 5000,
                });
            }

        } catch (error) {
            debugger;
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