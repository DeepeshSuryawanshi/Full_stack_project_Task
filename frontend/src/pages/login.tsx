import { LoginForm } from "@/components/login-form"
import api from '@/config/axios';
import { useState } from "react";
import { toast } from 'sonner';
import { saveTokenToCookies } from '../utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuthContext';
import type { AxiosResponse, AxiosError } from "axios";

interface LoginResponse {
    message: string;
    token: string;
    user: {
        id: number;
        email: string;
        username: string;
        password?: string; // Optional since we shouldn't store this
    };
}

export default function LoginPage() {
    const navigate = useNavigate();
    const { login: authLogin } = useAuth();
    const [isLoading, setIsLoading] = useState(false);

    async function login(email: string, password: string) {
        if (!email || !password) {
            toast.error("Please fill the password and email");
            return;
        }

        setIsLoading(true);
        try {
            const loginuser: AxiosResponse<LoginResponse> = await api.post('user/login', {
                email,
                password
            });
            console.info(loginuser);
            
            // Check if we got a successful response (presence of token indicates success)
            if (loginuser.data.token && loginuser.data.user) {
                // Clean the user data (remove password for security)
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password, ...userWithoutPassword } = loginuser.data.user;
                
                // Save token to cookies
                saveTokenToCookies(loginuser.data.token);
                
                // Use AuthContext to update global auth state
                authLogin(userWithoutPassword);
                
                toast.success(loginuser.data.message || "Login successful!");
                navigate('/dashboard');
            } else {
                toast.error(loginuser.data.message || "Login failed - invalid response");
            }
        } catch (error) {
            console.error('Login error:', error);

            const axiosError = error as AxiosError<{ message?: string }>;

            // Handle different types of errors
            if (axiosError.response?.data?.message) {
                toast.error(axiosError.response.data.message);
            } else if (axiosError.response?.status === 401) {
                toast.error("Invalid email or password");
            } else if (axiosError.response?.status && axiosError.response.status >= 500) {
                toast.error("Server error. Please try again later.");
            } else if (axiosError.code === 'ERR_NETWORK') {
                toast.error("Network error. Please check your connection.");
            } else {
                toast.error("An unexpected error occurred. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
                <LoginForm onSubmit={login} isLoading={isLoading} />
            </div>
        </div>
    )
}
