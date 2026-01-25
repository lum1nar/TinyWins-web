import { useState } from "react"
import { useNavigate } from "react-router-dom"

export default function Register() {
    const [curEmail, setCurEmail] = useState<string>('')
    const [curPassword, setCurPassword] = useState<string>('')
    const [curUsername, setCurUsername] = useState<string>('')
    const API_URL = import.meta.env.VITE_NODE_ENV == "production" ? import.meta.env.VITE_API_URL : "http://localhost:3000";

    const navigate = useNavigate();

    const handleRegister = async () => {
        // console.log(curEmail, curPassword)
        try {

            const res = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username: curUsername, email: curEmail, password: curPassword })
            })
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message)
            }
            setCurUsername('')
            setCurEmail('')
            setCurPassword('')
            navigate("/login")
        }
        catch (err) {
            console.log(err);
        }
    }

    return (
        <>
            <div className="min-h-screen flex justify-center items-center bg-slate-50">
                <div className="w-full max-w-md bg-white rounded-2xl text-center p-6 shadow-lg">

                    <div className="space-y-3 bg">
                        <h1 className="text-2xl font-semibold text-center">Register</h1>
                        <div className="flex justify-between border border-orange-100  bg-orange-50 gap-3 py-4 px-3 rounded-2xl">
                            <label className="text-md font-semibold " >Username:</label>
                            <input type="text" className="flex-1 focus:outline-none" value={curUsername} onChange={e => { setCurUsername(e.target.value) }} />
                        </div>
                        <div className="flex justify-between border border-orange-100  bg-orange-50 gap-3 py-4 px-3 rounded-2xl">
                            <label className="text-md font-semibold " >Email:</label>
                            <input type="text" className="flex-1 focus:outline-none" value={curEmail} onChange={e => { setCurEmail(e.target.value) }} />
                        </div>
                        <div className="flex justify-between border border-orange-100  bg-orange-50 gap-3 py-4 px-3 rounded-2xl">
                            <label className="text-md font-semibold">Password:</label>
                            <input type="password" className="flex-1 focus:outline-none" value={curPassword} onChange={e => { setCurPassword(e.target.value) }} />
                        </div>
                        <div className="flex justify-center gap-3">
                            <button onClick={handleRegister} className="flex-1 border font-semibold border-blue-100 rounded-md py-2 bg-blue-50 cursor-pointer hover:bg-blue-200">Submit</button>
                            <button onClick={() => navigate('/login')} className="flex-1 border font-semibold border-blue-100 rounded-md py-2 bg-blue-50 cursor-pointer hover:bg-blue-200">Go Back To Login</button>
                        </div>
                    </div>
                </div>

            </div >
        </>
    )
}
