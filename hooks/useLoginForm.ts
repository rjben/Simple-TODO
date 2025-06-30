import {useState} from "react";
import {z} from "zod";
import {signInSchema} from "@/lib/zod/signIn-schema";
import {signIn} from "next-auth/react";
import {useRouter} from "next/navigation";

export const useLoginForm = () => {
    const [formData, setFormData] = useState<z.infer<typeof signInSchema>>({
        username: '',
        password: ''
    });

    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter();

    const redirectTo = '/'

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

        const { username, password } = formData;

        try {
            const result = await signIn('credentials', {
                username: username,
                password,
                redirect: false
            })

            // Check if the sign-in was successful
            if (result?.error) {
                setError('Username or password is incorrect. Or verify your inbox for a verification email if you just registered.');
            } else {
                router.push(redirectTo)
            }
        } catch (error) {
            setError('An unexpected error occurred. Please try again later.')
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