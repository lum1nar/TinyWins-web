import { useState } from "react"

interface Subtodo {
    title: string;
}

interface LLMResopnse {
    subtodos: Subtodo[];
}

export default function Test() {
    const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY
    // console.log(DEEPSEEK_API_KEY)
    const [loading, setLoading] = useState<boolean>(false)
    const [response, setResponse] = useState("")
    const [prompt, setPrompt] = useState("")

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

main todo: ${prompt}
`

    const handleClick = async () => {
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
            const subtodos = answerObj.subtodos.map(sub => sub.title)

            console.log(subtodos)

            setResponse(answerText)
        }
        catch (err) {
            console.log(err)
        }
        finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="min-h-screen flex justify-center items-center bg-slate-100">
                <div className="flex w-full max-w-md shadow-xl p-10 justify-center rounded-2xl bg-white">
                    <div className="space-y-3 flex flex-col ">

                        <div className="flex items-center space-x-2">

                            <label >Prompt:</label>
                            <input
                                type="text"
                                className="flex-1 bg-amber-50 rounded-md px-2 py-2  font-semibold text-sm"
                                value={prompt}
                                onChange={e => { setPrompt(e.target.value) }}
                            />
                        </div>
                        <button onClick={handleClick} className=" border rounded-md px-2 py-2 cursor-pointer font-semibold text-sm">Ask DeepSeek</button>
                        <div className="flex justify-center">
                            {loading ? (
                                <div>loading....</div>
                            ) : (
                                response.length > 0 && response
                            )
                            }
                        </div>
                    </div>

                </div>
            </div>
        </>
    )
}
