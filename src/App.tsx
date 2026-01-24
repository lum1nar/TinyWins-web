import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Todo from "./Todo.tsx"
import Login from "./Login.tsx"
import Register from "./Register.tsx"

/* Todo
* onLogin
* Logout
* useNavigate
*/
function App() {

    return (
        <Router>
            <Routes>
                <Route path='/' element={<Todo />} />
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
            </Routes>
        </Router>
    )
}

export default App
