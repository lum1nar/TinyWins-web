import { useEffect, useState } from 'react'
import type { Todo } from './types'
import { useAuthContext } from './AuthContext.tsx';

export default function Todo() {
    const API_URL = import.meta.env.VITE_NODE_ENV == "production" ? import.meta.env.VITE_API_URL : "http://localhost:3000";
    const [todos, setTodos] = useState<Todo[]>([]);
    const [curTodo, setCurTodo] = useState('');
    const [error, setError] = useState('');
    const { user, Logout } = useAuthContext();

    // console.log(user);

    useEffect(() => {
        console.log("This will run everytime")
        const loadResponse = async () => {
            const res = await fetch(`${API_URL}/todos`, {
                credentials: "include"
            });
            const data = await res.json();
            setTodos(data);
        };
        loadResponse();
    }, [])

    // const addSubTodo = async () => {
    //
    // }

    const addTodo = async () => {
        try {

            setTodos(todos => [...todos, { id: Date.now(), title: curTodo, completed: false, notes: "" }])
            const res = await fetch(`${API_URL}/todos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ title: curTodo }),
                credentials: "include"
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.message);
                throw new Error(data.message)
            }

            console.log(data.id)

            setError('');
            setCurTodo('')
        }
        catch (err) {
            console.log(err)
        }
    }

    const deleteTodo = async (id: number) => {
        try {
            setTodos(todos => todos.filter(todo => todo.id != id))
            const res = await fetch(`${API_URL}/todos/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include"
            });
            const deletedEntry = await res.json();
            console.log(deletedEntry)
        }
        catch (err) {
            console.log(err)
        }
    }

    const toggleTodo = async (id: number) => {
        try {
            setTodos(todos =>
                todos.map(todo =>
                    todo.id === id
                        ? { ...todo, completed: !todo.completed }
                        : todo))
            const res = await fetch(`${API_URL}/todos/${id}/toggle`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include"
            });
            const patchedEntry = await res.json();
            console.log(patchedEntry)
        }
        catch (err) {
            console.log(err)
        }
    }

    return (
        <>
            <div className="min-h-screen bg-slate-100 flex justify-center items-center">
                <div className="w-full max-w-md bg-white rounded-2xl text-center shadow-lg p-6">
                    <div className="h-full flex justify-evenly items-center">

                        <div className="flex w-full justify-between items-center h-16 px-4">
                            {/* 左邊 username */}
                            {user &&
                                <div className="text-lg font-semibold text-slate-800">
                                    {user.username}'s Todo List
                                </div>}

                            {/* 右邊 logout */}
                            <button
                                onClick={Logout}
                                className="px-4 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-slate-800 font-medium transition"
                            >
                                Logout
                            </button>
                        </div>

                    </div>
                    {/* todo items */}
                    <div className="space-y-3">
                        {error &&
                            <div className="text-slate-800 font-semibold border border-red-200 bg-red-200 mb-2 p-2 rounded-2xl">{error}</div>
                        }
                        {todos.length > 0 &&
                            todos.filter(todo => todo.completed !== true)
                                .map(todo => (
                                    <div key={todo.id} className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                                        <div className="flex items-center gap-3">
                                            <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} className="appearance-none w-6 h-6 rounded-full border-2 border-slate-300 checked:bg-blue-500 checked:border-blue-500 transition cursor-pointer " />
                                            <span className="text-slate-700">{todo.title}</span>
                                        </div>
                                        <button onClick={() => deleteTodo(todo.id)} className="text-slate-400 hover:text-red-500 transition">X</button>
                                    </div>
                                ))}
                        {todos.length > 0 &&
                            todos.filter(todo => todo.completed == true)
                                .reverse()
                                .map(todo => (
                                    <div key={todo.id} className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                                        <div className="flex items-center gap-3">
                                            <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} className="appearance-none w-6 h-6 rounded-full border-2 border-slate-300 checked:bg-blue-500 checked:border-blue-500 transition cursor-pointer " />
                                            <span className="text-slate-700">{todo.title}</span>
                                        </div>
                                        <button onClick={() => deleteTodo(todo.id)} className="text-slate-400 hover:text-red-500 transition">X</button>
                                    </div>
                                ))}
                        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                            <input
                                type="text"
                                placeholder="新增待辦事項..."
                                className="flex-1 text-slate-700 focus:outline-none "
                                value={curTodo}
                                onChange={e => setCurTodo(e.target.value)}
                                onKeyDown={e => {
                                    if (e.key === "Enter") {
                                        addTodo();
                                    }
                                }
                                }
                            />
                            <button onClick={addTodo} className="text-2xl text-slate-400 hover:text-blue-500 transition">+</button>
                        </div>

                    </div>
                </div>
            </div >

        </>
    )
}
