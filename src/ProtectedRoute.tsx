import { Navigate } from "react-router-dom";
import type { ReactNode } from 'react'
import { useAuthContext } from "./AuthContext";

export function ProtectedRoute({ children }: { children: ReactNode }) {
    const { loading, isLoggedIn } = useAuthContext()
    if (loading) {
        return <div className="min-h-screen flex justify-center items-center bg-slate-100">
            <div className="text-2xl font-semibold rounded-xl py-8 px-4 bg-white shadow-md">
                loading
            </div>
        </div>
    }
    if (!isLoggedIn) {
        return <Navigate to="/login" replace />
    }
    return children
}
