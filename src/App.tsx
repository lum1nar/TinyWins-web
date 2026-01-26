import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Todo from "./Todo.tsx"
import Login from "./Login.tsx"
import Register from "./Register.tsx"
import Test from "./Test.tsx"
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
                    <Route path='/test' element={<Test />} />

                </Routes>
            </Router>
        </AuthProvider >
    )
}

export default App
