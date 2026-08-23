import { Platform } from "react-native";
import { create } from "zustand";
import { User } from "@/types/user";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import { authClient } from "@/lib/auth-client";

interface AuthStore {
    authUser: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isHydrated: boolean;
    signUpEmail: (name: string, email: string, password: string) => Promise<boolean>;

    signIn: (
        email: string,
        password: string,
        rememberMe?: boolean,
    ) => Promise<boolean>;
    checkSession: () => Promise<void>;

    getMe: () => Promise<void>;
    gettingMe: boolean;

    forgotPassword: (email: string) => Promise<boolean>;
    resetPassword: (token: string, newPassword: string) => Promise<boolean>;

    sendEmailVerificationOtp: (email: string) => Promise<boolean>;
    verifyEmailOtp: (email: string, otp: string) => Promise<boolean>;

    signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
    authUser: null,
    isAuthenticated: false,
    isLoading: false,
    isHydrated: false,
    gettingMe: false,

    signUpEmail: async (name: string, email: string, password: string) => {
        set({ isLoading: true });
        try {
            const response = await authClient.signUp.email({
                name: name.trim(),
                email: email.trim(),
                password: password.trim(),
            });
            if (response.error) {
                toast.error(response.error.message || "Sign up failed");
                return false;
            }
            toast.success("Welcome! Please verify your email to continue");
            return true;
        } catch (error) {
            console.error("Sign up email error:", error);
            toast.error("An unexpected error occurred. Please try again.");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },
    signIn: async (email, password, rememberMe = true) => {
        set({ isLoading: true });
        try {
            const response = await authClient.signIn.email({
                email: email.trim(),
                password: password.trim(),
                rememberMe,
            });

            if (response.error) {
                const errorMsg = response.error.message;

                if (errorMsg?.toLowerCase().includes("not verified")) {
                    toast.error("Please verify your email first");
                } else if (
                    errorMsg?.toLowerCase().includes("invalid") ||
                    errorMsg?.toLowerCase().includes("incorrect")
                ) {
                    toast.error("Invalid email or password");
                } else {
                    toast.error(errorMsg || "Sign in failed");
                }
                return false;
            }

            const session = await authClient.getSession();
            if (session?.data?.user) {
                const sessionUser = session.data.user as unknown as User;
                set({
                    isAuthenticated: true,
                    authUser: {
                        ...sessionUser,
                        role: sessionUser.role,
                    } as User,
                });
                toast.success("Welcome back!");
                await get().getMe();
                return true;
            }

            return false;
        } catch (error: any) {
            console.error("Sign in error:", error);
            toast.error("An unexpected error occurred. Please try again.");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    signOut: async () => {
        set({ isLoading: true });
        try {
            await authClient.signOut();
            set({ authUser: null, isAuthenticated: false });
            toast.success("Signed out successfully");
        } catch (error: any) {
            console.error("Sign out error:", error);
            toast.error("Sign out failed");
        } finally {
            set({ isLoading: false });
        }
    },

    checkSession: async () => {
        set({ isLoading: true });
        try {
            const session = await authClient.getSession();

            if (session?.data?.user) {
                const sessionUser = session.data.user as unknown as User;
                set({
                    isAuthenticated: true,
                    authUser: {
                        ...sessionUser,
                        role: sessionUser.role,
                    } as User,
                });
                await get().getMe();
            } else {
                set({ authUser: null, isAuthenticated: false });
            }
        } catch (error) {
            set({ authUser: null, isAuthenticated: false });
            if (__DEV__) {
                console.warn("Check session error:", error);
            }
        } finally {
            set({ isLoading: false, isHydrated: true });
        }
    },

    forgotPassword: async (email) => {
        set({ isLoading: true });
        try {
            const response = await authClient.requestPasswordReset({
                email: email.trim(),
                redirectTo: `${process.env.EXPO_PUBLIC_API_BASE_URL}/api/auth/redirect/reset-password`,
            });
            if (response.error) {
                toast.error(response.error.message || "Failed to send reset email");
                return false;
            }

            toast.success("Password reset instructions sent to your email");
            return true;
        } catch (error) {
            console.error("Forgot password error:", error);
            toast.error("Failed to send reset email");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    resetPassword: async (token, newPassword) => {
        set({ isLoading: true });
        try {
            const response = await authClient.resetPassword({
                token: token,
                newPassword: newPassword.trim(),
            });

            if (response.error) {
                toast.error(response.error.message || "Password reset failed");
                return false;
            }

            toast.success("Password reset successfully");
            return true;
        } catch (error) {
            console.error("Reset password error:", error);
            toast.error("Password reset failed");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    sendEmailVerificationOtp: async (email) => {
        set({ isLoading: true });
        try {
            const response = await authClient.emailOtp.sendVerificationOtp({
                email: email.trim().toLowerCase(),
                type: "email-verification",
            });
            if (response.error) {
                toast.error(
                    response.error.message || "Could not send verification code",
                );
                return false;
            }
            toast.success("We sent a verification code to your email");
            return true;
        } catch (error) {
            console.error("sendEmailVerificationOtp error:", error);
            toast.error("Could not send verification code");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    verifyEmailOtp: async (email, otp) => {
        set({ isLoading: true });
        try {
            const response = await authClient.emailOtp.verifyEmail({
                email: email.trim().toLowerCase(),
                otp: otp.replace(/\s/g, ""),
            });
            if (response.error) {
                toast.error(
                    response.error.message || "Invalid or expired code",
                );
                return false;
            }
            toast.success("Email verified");

            const session = await authClient.getSession();
            if (session?.data?.user) {
                const sessionUser = session.data.user as unknown as User;
                set({
                    isAuthenticated: true,
                    authUser: {
                        ...sessionUser,
                        role: sessionUser.role,
                    } as User,
                });
                await get().getMe();
            }
            return true;
        } catch (error) {
            console.error("verifyEmailOtp error:", error);
            toast.error("Verification failed");
            return false;
        } finally {
            set({ isLoading: false });
        }
    },

    getMe: async () => {
        set({ gettingMe: true });
        try {
            const response = await axiosInstance.get("/auth/me");
            const user = response.data?.data;
            if (user && typeof user === "object") {
                set({
                    authUser: { ...get().authUser, ...user } as User,
                });
            }
        } catch (error) {
            console.error("Get me error:", error);
        } finally {
            set({ gettingMe: false });
        }
    },
}));