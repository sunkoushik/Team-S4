import React, { useEffect, useRef, useState } from 'react'

function useLocalStorage(key, initialValue) {
    const [value, setValue] = useState(() => {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : initialValue
    })
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value))
    }, [key, value])
    return [value, setValue]
}

export default function ReminderApp() {
    const [reminders, setReminders] = useLocalStorage('reminders', [])
    const [text, setText] = useState('')
    const [time, setTime] = useState('')
    const [editingId, setEditingId] = useState(null)
    const audioRef = useRef(null)

    // Check every second
    useEffect(() => {
        const id = setInterval(() => {
            const now = Date.now()
            setReminders(prev => prev.map(r => {
                if (!r.triggered && r.time <= now) {
                    return { ...r, triggered: true }
                }
                return r
            }))
        }, 1000)
        return () => clearInterval(id)
    }, [setReminders])

    // Play sound for newly triggered reminders
    useEffect(() => {
        const hasNewlyTriggered = reminders.some(r => r.triggered && !r.played)
        if (hasNewlyTriggered && audioRef.current) {
            audioRef.current.currentTime = 0
            audioRef.current.play().catch(() => {})
            setReminders(prev => prev.map(r => r.triggered ? { ...r, played: true } : r))
        }
    }, [reminders, setReminders])

    const addReminder = (e) => {
        e.preventDefault()
        const t = text.trim()
        if (!t || !time) return
        const millis = new Date(time).getTime()
        if (Number.isNaN(millis)) return
        if (editingId) {
            setReminders(prev => prev.map(r => r.id === editingId ? { ...r, text: t, time: millis, triggered: false, played: false } : r))
            setEditingId(null)
        } else {
            const r = { id: Date.now(), text: t, time: millis, triggered: false, played: false }
            setReminders(prev => [r, ...prev])
        }
        setText('')
        setTime('')
    }

    const removeReminder = (id) => setReminders(prev => prev.filter(r => r.id !== id))
    const startEdit = (r) => {
        setEditingId(r.id)
        setText(r.text)
        const iso = new Date(r.time).toISOString().slice(0,16)
        setTime(iso)
    }

    return (
        <div className="min-h-[60vh] bg-[#0f172a] text-white rounded-xl p-4">
            <audio ref={audioRef} src="https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg" preload="auto" />
            <h3 className="text-xl font-semibold mb-4">Reminders</h3>
            <form onSubmit={addReminder} className="grid gap-2 md:grid-cols-4 items-end mb-4">
                <input
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none placeholder-gray-300 md:col-span-2"
                    placeholder="Reminder text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <input
                    type="datetime-local"
                    className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none placeholder-gray-300"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                />
                <button type="submit" className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg">{editingId ? 'Save' : 'Add'}</button>
            </form>

            <div className="space-y-2">
                {reminders.map(r => (
                    <div key={r.id} className={`flex items-center justify-between bg-white/10 border border-white/20 rounded-xl p-3 ${r.triggered ? 'ring-2 ring-yellow-400' : ''}`}>
                        <div className="flex-1">
                            <div className="font-medium">{r.text}</div>
                            <div className="text-xs text-gray-300">{new Date(r.time).toLocaleString()}</div>
                            {r.triggered && <div className="text-xs text-yellow-300">Time's up!</div>}
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => startEdit(r)} className="px-3 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg">Edit</button>
                            <button onClick={() => removeReminder(r.id)} className="px-3 py-2 bg-red-500 hover:bg-red-600 rounded-lg">Delete</button>
                        </div>
                    </div>
                ))}
                {reminders.length === 0 && <div className="text-sm text-gray-300">No reminders yet.</div>}
            </div>
        </div>
    )
}


