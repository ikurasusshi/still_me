import { useState, useEffect } from 'react'
import './App.css'

type Phase = 'input' | 'waiting' | 'decision' | 'result'

const WAIT_TIME = 10 // 5分（秒）

function App() {
  const [phase, setPhase] = useState<Phase>('input')
  const [urge, setUrge] = useState('')
  const [remainingTime, setRemainingTime] = useState(WAIT_TIME)
  const [decided, setDecided] = useState<'yes' | 'no' | null>(null)
  const [restraintCount, setRestraintCount] = useState(() => {
    const saved = localStorage.getItem('restraintCount')
    return saved ? parseInt(saved, 10) : 0
  })

  // タイマー処理
  useEffect(() => {
    if (phase !== 'waiting') return

    if (remainingTime <= 0) {
      setPhase('decision')
      return
    }

    const timer = setInterval(() => {
      setRemainingTime((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [phase, remainingTime])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!urge.trim()) return
    setRemainingTime(WAIT_TIME)
    setPhase('waiting')
  }

  const handleDecision = (choice: 'yes' | 'no') => {
    setDecided(choice)
    if (choice === 'no') {
      const newCount = restraintCount + 1
      setRestraintCount(newCount)
      localStorage.setItem('restraintCount', String(newCount))
    }
    setPhase('result')
  }

  const handleReset = () => {
    setPhase('input')
    setUrge('')
    setDecided(null)
    setRemainingTime(WAIT_TIME)
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // 入力画面
  if (phase === 'input') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-white flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
            Still Me
          </h1>
          <p className="text-center text-gray-500 mb-6">
            衝動を感じたら、まず5分待ってみよう
          </p>

          {restraintCount > 0 && (
            <div className="text-center mb-6 p-3 bg-green-50 rounded-lg">
              <span className="text-green-600 font-medium">
                これまでの我慢: {restraintCount}回
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <textarea
              value={urge}
              onChange={(e) => setUrge(e.target.value)}
              placeholder="今、何をしたいと感じていますか？"
              className="w-full p-4 border border-gray-200 rounded-xl resize-none h-32 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button
              type="submit"
              className="w-full mt-4 py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 transition"
            >
              5分待ってみる
            </button>
          </form>
        </div>
      </div>
    )
  }

  // 待機画面
  if (phase === 'waiting') {
    const progress = ((WAIT_TIME - remainingTime) / WAIT_TIME) * 100

    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-white flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            深呼吸しよう
          </h2>

          <div className="relative w-40 h-40 mx-auto mb-6">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#e5e7eb"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#6366f1"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 70}
                strokeDashoffset={2 * Math.PI * 70 * (1 - progress / 100)}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-gray-800">
                {formatTime(remainingTime)}
              </span>
            </div>
          </div>

          <p className="text-gray-500 mb-4">
            「{urge.length > 20 ? urge.slice(0, 20) + '...' : urge}」
          </p>
          <p className="text-sm text-gray-400">
            時間が経つまでお待ちください
          </p>
        </div>
      </div>
    )
  }

  // 決定画面
  if (phase === 'decision') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-white flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            5分経ちました
          </h2>
          <p className="text-gray-500 mb-8">
            Do you want to act on this?
          </p>

          <div className="bg-gray-50 rounded-xl p-4 mb-8">
            <p className="text-gray-600 italic">"{urge}"</p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => handleDecision('no')}
              className="flex-1 py-4 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition"
            >
              No
            </button>
            <button
              onClick={() => handleDecision('yes')}
              className="flex-1 py-4 bg-gray-400 text-white rounded-xl font-medium hover:bg-gray-500 transition"
            >
              Yes
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 結果画面
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-100 to-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        {decided === 'no' ? (
          <>
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              よく我慢しました！
            </h2>
            <p className="text-gray-500 mb-4">
              冷静な判断ができましたね。
              <br />
              自分を誇りに思ってください。
            </p>
            <div className="bg-green-50 rounded-xl p-4 mb-8">
              <span className="text-green-600 font-bold text-2xl">
                {restraintCount}回目の成功！
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="text-6xl mb-4">💭</div>
            <h2 className="text-2xl font-bold text-indigo-600 mb-2">
              よく考えた上での判断です
            </h2>
            <p className="text-gray-500 mb-8">
              5分間待って、冷静に考えた結果です。
              <br />
              その判断を大切にしてください。
            </p>
          </>
        )}

        <button
          onClick={handleReset}
          className="w-full py-3 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 transition"
        >
          ホームに戻る
        </button>
      </div>
    </div>
  )
}

export default App
