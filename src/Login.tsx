import { useNavigate } from "react-router-dom"
import { useState } from "react"

export default function Login() {
    const navigate = useNavigate();
    const [curEmail, setCurEmail] = useState<string>('')
    const [curPassword, setCurPassword] = useState<string>('')

    const handleLogin = async () => {
        try {
            // console.log(curEmail, curPassword)
            const res = await fetch("http://localhost:3000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email: curEmail, password: curPassword }),
                credentials: "include"

            })
            const data = await res.json();

        }
        catch (err) {
            console.log(err)
        }
    }
    return (
        <>
            <div className="min-h-screen flex justify-center items-center bg-slate-50">
                <div className="w-full max-w-md bg-white rounded-2xl text-center p-6 shadow-lg">

                    <div className="space-y-3 bg">
                        <h1 className="text-2xl font-semibold text-center">Login</h1>
                        <div className="flex justify-between border border-orange-100  bg-orange-50 gap-3 py-4 px-3 rounded-2xl">
                            <label className="text-md font-semibold">Email:</label>
                            <input type="text" className="flex-1 focus:outline-none " value={curEmail} onChange={e => { setCurEmail(e.target.value) }} />
                        </div>
                        <div className="flex justify-between border border-orange-100  bg-orange-50 gap-3 py-4 px-3 rounded-2xl">
                            <label className="text-md font-semibold">Password:</label>
                            <input type="text" className="flex-1 focus:outline-none " value={curPassword} onChange={e => { setCurPassword(e.target.value) }} />
                        </div>
                        <div className="flex justify-center gap-3">
                            <button onClick={handleLogin} className="flex-1 cursor-pointer border font-semibold border-blue-100 rounded-md py-2 bg-blue-50 hover:bg-blue-200">Submit</button>
                            <button onClick={() => navigate('/register')} className="flex-1 font-semibold cursor-pointer border border-blue-100 rounded-md py-2 bg-blue-50 hover:bg-blue-200">Register</button>
                        </div>
                    </div>
                </div>

            </div>
        </>
    )
}
