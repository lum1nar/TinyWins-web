import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Todo from "./Todo.tsx"
import Login from "./Login.tsx"
import Register from "./Register.tsx"
import { AuthProvider } from "./AuthContext.tsx"
import { ProtectedRoute } from './ProtectedRoute.tsx'

/* Todo
* onLogin
* Logout
* useNavigate
*/
function App() {
    // console.log(user, isLoggedIn, loading);

    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path='/' element={
                        <ProtectedRoute>
                            <Todo />
                        </ProtectedRoute>
                    } />
                    <Route path='/login' element={<Login />} />
                    <Route path='/register' element={<Register />} />
                </Routes>
            </Router>
        </AuthProvider >
    )
}

export default App
