import { useEffect, useState, useMemo } from 'react'
import type { Todo } from './types'
import { useAuthContext } from './AuthContext.tsx';

interface Subtodo {
    id: number;
    title: string;
    completed: boolean;
    main_todo_id: number;
}

interface LLMResopnse {
    subtodos: Subtodo[];
}

export default function Todo() {
    const API_URL = import.meta.env.VITE_NODE_ENV == "production" ? import.meta.env.VITE_API_URL : "http://localhost:3000";
    const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY
    // console.log(DEEPSEEK_API_KEY)
    const [loading, setLoading] = useState<boolean>(false)

    const [todos, setTodos] = useState<Todo[]>([]);
    const [subTodos, setSubTodos] = useState<Subtodo[]>([]);
    const [curTodo, setCurTodo] = useState('');
    const [error, setError] = useState('');
    const [mainId, setMainId] = useState<number | null>(null);

    const { user, Logout } = useAuthContext();

    const [subModalOpen, setSubModalOpen] = useState(false)
    const [generatedSubTodos, setGeneratedSubTodos] = useState<Subtodo[]>([])
    const [selectedSubIds, setSelectedSubIds] = useState<Set<number>>(new Set())

    const llmPrompt = `
我希望你幫我把一個主要待辦事項 (main todo) 拆解成 4 個可以立即執行的小任務 (subtodo)。  

規則如下：
1. 每個 subtodo 必須對應 Atomic Habits 四大原則中的一個，且順序固定：
   - 第 1 個 subtodo → Make it obvious
   - 第 2 個 subtodo → Make it easy
   - 第 3 個 subtodo → Make it attractive
   - 第 4 個 subtodo → Make it satisfying
2. 每個 subtodo 都必須是具體可行的行動
3. subtodo title 自然隱含該原則的內容，不需要分欄存原則
4. 輸出 JSON，格式如下：
{
  "subtodos": [
    { "title": "子任務 1" },
    { "title": "子任務 2" },
    { "title": "子任務 3" },
    { "title": "子任務 4" }
  ]
}
5. make it satisfying 的獎勵不可以和目標矛盾，如果目標是減重，獎勵就不可以是飲食。獎勵可以是長遠的，例如：達成 10 次之後，可以買一個小飾品獎勵自己。

範例輸入：
"健身"

範例輸出：
{
  "subtodos": [
    { "title": "把瑜伽墊鋪好放在客廳明顯位置" },
    { "title": "把運動服和鞋子放床邊，穿好即可開始" },
    { "title": "播放喜歡的音樂，讓運動更有趣" },
    { "title": "完成 10 分鐘瑜伽後喝一杯自己喜歡的飲料獎勵自己" }
  ]
}

請根據以上規則，幫我拆解我給的 main todo。

main todo: ${curTodo}
`
    useEffect(() => {
        console.log("selectedSubIds 更新了:", selectedSubIds)
    }, [selectedSubIds])

    useEffect(() => {
        console.log("This will run once");

        const loadResponse = async () => {
            try {
                const [todoRes, subRes] = await Promise.all([
                    fetch(`${API_URL}/todos`, {
                        credentials: "include",
                    }),
                    fetch(`${API_URL}/subtodos`, {
                        credentials: "include",
                    }),
                ]);

                const todosData = await todoRes.json();
                const subtodosData = await subRes.json();

                setTodos(todosData);
                setSubTodos(subtodosData);
            } catch (err) {
                console.error("Failed to load todos:", err);
            }
        };

        loadResponse();
    }, []);

    // 目前還沒理解 TODO
    const subtodosByTodoId = useMemo(() => {
        //key 是 number, value 是 subtodo[]
        return subTodos.reduce<Record<number, Subtodo[]>>((acc, st) => {
            if (!acc[st.main_todo_id]) acc[st.main_todo_id] = []
            acc[st.main_todo_id].push(st)
            return acc
        }, {})
    }, [subTodos])

    const getSubTodo = async () => {
        setLoading(true)
        try {
            setLoading(true)
            const res = await fetch("https://api.deepseek.com/chat/completions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${DEEPSEEK_API_KEY}`
                    },
                    body: JSON.stringify({
                        "model": "deepseek-chat",
                        "messages": [
                            { "role": "system", "content": "You are a helpful assistant." },
                            { "role": "user", "content": `${llmPrompt}` }
                        ],
                        "stream": false
                    })
                })
            const data = await res.json()
            const answerText = data.choices[0].message.content;

            const answerObj: LLMResopnse = JSON.parse(answerText);

            // Add id to subtodos temporarily for selection in the modal
            // ...st 用來展開 st 內部所有屬性
            // 不然直接傳 st 的話會多包一層 st 讀取會變成 subsWithId.st.title
            const subsWithId = answerObj.subtodos.map((st, idx) => ({ ...st, id: idx }))
            setGeneratedSubTodos(subsWithId)
            return subsWithId

            console.log(subsWithId);
            // console.log(subtodos)
            // return subtodos

        }
        catch (err) {
            console.log(err)
        }
        finally {
            setLoading(false)
        }
    }

    const toggleSubSelect = (id: number) => {
        console.log("Toggle", id)
        setSelectedSubIds(prev => {
            const newSet = new Set(prev)
            if (newSet.has(id)) newSet.delete(id)
            else newSet.add(id)
            return newSet
        })
    }

    const confirmAddTodo = async () => {
        console.log("最後選取")
        const subtodos = generatedSubTodos.filter(st =>
            selectedSubIds.has(st.id)
        )
        console.log(subTodos)
        console.log("要新增的 subtodos:", subtodos)

        const res = await Promise.all(
            subtodos.map(st =>
                fetch(`${API_URL}/subtodos`, {  // ← 注意這裡要用 () 不是 ``
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ title: st.title, main_todo_id: mainId }),
                    credentials: "include"
                })
            ))

        // 同時重新拉取 todos 和 subtodos
        const [todoRes, subRes] = await Promise.all([
            fetch(`${API_URL}/todos`, { credentials: "include" }),
            fetch(`${API_URL}/subtodos`, { credentials: "include" })
        ]);

        const todosData = await todoRes.json();
        const subtodosData = await subRes.json();

        console.log("從 API 拿到的新資料:")
        console.log("todos:", todosData)
        console.log("subtodos:", subtodosData)

        setTodos(todosData);  // ← 更新 todos
        setSubTodos(subtodosData);
        setSubModalOpen(false)
        setSelectedSubIds(new Set());
    }

    // const confirmAddTodo = async () => {
    //     console.log("最後選取")
    //     const subtodos = generatedSubTodos.filter(st =>
    //         selectedSubIds.has(st.id)
    //     )
    //     console.log(subtodos)
    //     const res = await Promise.all(
    //         subtodos.map(st =>
    //             fetch(`${API_URL}/subtodos`, {
    //                 method: "POST",
    //                 headers: {
    //                     "Content-Type": "application/json"
    //                 },
    //                 body: JSON.stringify({ title: st.title, main_todo_id: mainId }),
    //                 credentials: "include"
    //             })
    //         ))
    //
    //     // for (const r of res) {
    //     //     const data = await r.json();
    //     //
    //     //     if (!r.ok) {
    //     //         setError(data.message);
    //     //         throw new Error(data.message)
    //     //     }
    //     //     console.log("新增 subtodo ", r)
    //     // }
    //
    //     // FIX::::::::::::
    //     // 重新拉取所有 subtodos 
    //
    //     const subRes = await fetch(`${API_URL}/subtodos`, { credentials: "include" });
    //     const subtodosData = await subRes.json();
    //     setSubModalOpen(false)
    //     setSelectedSubIds(new Set()); // 清空選取
    //
    //     console.log("更新前")
    //     console.log(subTodos)
    //
    //     setSubTodos(subtodosData);
    //
    //     console.log("更新後")
    //     console.log(subTodos)
    //
    //     console.log("subTodos 更新")
    //
    //     // 更新 state
    //
    // }
    //
    const addTodo = async () => {
        setSubModalOpen(true)
        try {

            // FIX: 前後端 ID 不一致.............
            setTodos(todos => [...todos, { id: Date.now(), title: curTodo, completed: false, notes: "" }])
            setError('');
            setCurTodo('')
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
            setMainId(data.id)
            const subsWithId = await getSubTodo()

            console.log("放進set")
            if (!subsWithId) {
                throw new Error("LLM 沒有生成 subTodo")
            }
            setSelectedSubIds(new Set(subsWithId.map(st => st.id)))
            console.log(selectedSubIds)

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
                            todos.filter(todo => !todo.completed)
                                .map(todo => {
                                    const subForThis = subTodos.filter(st => st.main_todo_id === todo.id)
                                    return (
                                        <div key={todo.id} className="flex flex-col gap-1">
                                            {/* Main todo */}
                                            <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition">
                                                <div className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={todo.completed}
                                                        onChange={() => toggleTodo(todo.id)}
                                                        className="appearance-none w-6 h-6 rounded-full border-2 border-slate-300 checked:bg-blue-500 checked:border-blue-500 transition cursor-pointer "
                                                    />
                                                    <span className="text-slate-700">{todo.title}</span>
                                                </div>
                                                <button
                                                    onClick={() => deleteTodo(todo.id)}
                                                    className="text-slate-400 hover:text-red-500 transition"
                                                >
                                                    X
                                                </button>
                                            </div>

                                            {/* Subtodos */}
                                            {subForThis?.length > 0 && (
                                                <div className="flex flex-col justify-end items-start ml-6 space-y-1 text-sm text-slate-600">
                                                    {subForThis.map(st => <div key={st.id}>• {st.title}</div>)}
                                                </div>
                                            )}
                                        </div>
                                    )
                                })

                        }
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
            {subModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-80 max-h-[80vh] overflow-y-auto">
                        <h2 className="text-lg font-bold mb-4">選擇要保留的 SubTodos</h2>
                        {loading ?
                            <div>Loading</div> :
                            <>
                                <ul>
                                    {generatedSubTodos.map(st => (
                                        <li key={st.id} className="flex items-center mb-2">
                                            <input type="checkbox" checked={selectedSubIds.has(st.id)} onChange={() => toggleSubSelect(st.id)} className="mr-2" />
                                            <span>{st.title}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-4 flex justify-end gap-2">
                                    <button onClick={() => setSubModalOpen(false)} className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400">Cancel</button>
                                    <button onClick={confirmAddTodo} className="px-4 py-2 rounded bg-blue-500 text-white hover:bg-blue-600">Confirm</button>
                                </div></>
                        }
                    </div>
                </div>
            )}

        </>
    )
}
