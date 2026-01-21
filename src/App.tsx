import { useState, useEffect } from 'react'
import type { Todo } from './types'

function App() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [curTodo, setCurTodo] = useState('');
    const [curNote, setCurNote] = useState('');

    useEffect(() => {
        console.log("This will run everytime")
        const loadResponse = async () => {
            const res = await fetch("http://localhost:3000/todos");
            const data = await res.json();
            setTodos(data);
        };
        loadResponse();
    }, [])

    const addTodo = async () => {
        try {

            const res = await fetch("http://localhost:3000/todos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ title: curTodo, notes: curNote })
            });
            const data = await res.json();
            setTodos(todos => [...todos, data])
            setCurTodo('')
        }
        catch (err) {
            console.log(err)
        }
    }

    return (
        <>
            <div className="min-h-screen bg-slate-100 flex justify-center items-center">
                <div className="w-full max-w-md bg-white rounded-2xl text-center shadow-lg p-6">
                    <h1 className="text-2xl font-semibold text-slate-800 text-center mb-6">
                        Todo List
                    </h1>

                    {/* todo items */}
                    <div className="space-y-3">
                        {todos && todos.map(todo => (
                            <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                                <div className="flex items-center gap-3">
                                    <input type="checkbox" className="w-6 h-6 accent-blue-500 " />
                                    <span className="text-slate-700">{todo.title}</span>
                                </div>
                                <button className="text-slate-400 hover:text-red-500 transition">x</button>
                            </div>
                        ))}
                        <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                            <input
                                type="text"
                                placeholder="新增待辦事項..."
                                className="flex-1 text-slate-700 focus:outline-none"
                                value={curTodo}
                                onChange={e => setCurTodo(e.target.value)}
                            />
                            <button onClick={addTodo} className="text-2xl text-slate-400 hover:text-blue-500 transition">+</button>
                        </div>

                    </div>
                </div>
            </div >

        </>
    )
}

export default App
