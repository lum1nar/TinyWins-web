import { useState, useEffect } from 'react'

function App() {
    const [message, setMessage] = useState([]);

    useEffect(() => {
        console.log("This will run everytime")
        const loadResponse = async () => {
            const res = await fetch("http://localhost:3000/api/todos");
            const text = await res.json();
            setMessage(text);
        }
        loadResponse();
    }, [])

    return (
        <>
            <div className="min-h-screen bg-slate-100 flex justify-center items-center">
                <div className="w-full max-w-md bg-white rounded-2xl text-center shadow-lg p-6">
                    <h1 className="text-2xl font-semibold text-slate-800 text-center mb-6">
                        Todo List
                    </h1>

                    {/* todo items */}
                    <div className="space-y-3">
                        {message && message.map(todo => (
                            <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" className="w-6 h-6 accent-blue-500 " />
                                    <span className="text-slate-700">{todo.title}</span>
                                </div>
                                <button className="text-slate-400 hover:text-red-500 transition">x</button>
                            </div>
                        ))}

                    </div>
                </div>
            </div>

        </>
    )
}

export default App
