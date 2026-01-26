import { createContext, useContext, useState, useEffect } from 'react';

import type { ReactNode } from 'react'

type User = { id: number, email: string, username: string } | null;

interface AuthContextType {
    user: User;
    isLoggedIn: boolean;
    loading: boolean;
    Login: (email: string, password: string) => Promise<boolean>;
    Logout: () => Promise<void>

}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuthContext() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuthContext must be used within AuthProvider");
    }
    return context
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<{ id: number, username: string, email: string } | null>(null);
    const [loading, setLoading] = useState(true)

    const API_URL = import.meta.env.VITE_NODE_ENV == "production" ? import.meta.env.VITE_API_URL : "http://localhost:3000";

    useEffect(() => {
        const checkLogin = async () => {

            console.log("Checking Authentication");
            try {
                const res = await fetch(`${API_URL}/me`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        credentials: "include"
                    }) // console.log(res);
                if (!res.ok) {
                    setUser(null);
                    throw new Error("身份驗證失敗")
                    return;
                }

                const data = await res.json();
                setUser(data.user);
                // console.log(data);

            } catch (err) {
                console.log(err);
                setUser(null);
            } finally {
                setLoading(false);
            }

        }
        checkLogin();
    }, [])

    const Login = async (curEmail: string, curPassword: string) => {
        try {
            setLoading(true);
            // console.log(curEmail, curPassword)
            console.log(API_URL)

            console.log(import.meta.env.VITE_NODE_ENV)
            console.log(import.meta.env.VITE_API_URL)

            const res = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email: curEmail, password: curPassword }),
                credentials: "include"

            })

            const user = await res.json();

            if (!res.ok) {
                throw new Error("登入失敗");
            }

            setUser(user)
            // console.log(user);
            return true;

        }
        catch (err) {
            console.log(err)
            return false
        }
        finally {
            setLoading(false);
        }
    }
    const Logout = async () => {
        try {
            setLoading(true)
            const res = await fetch(`${API_URL}/logout`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include"
            })
            if (!res.ok) {
                throw Error("登出失敗")
            }
            setUser(null);
        }
        catch (err) {
            console.log(err);
        }
        finally {
            setLoading(false)

        }
    }

    return <AuthContext.Provider value={{ user, isLoggedIn: !!user, loading, Login, Logout }}>
        {children}
    </AuthContext.Provider>;
}


