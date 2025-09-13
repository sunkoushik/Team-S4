import React, { useEffect, useMemo, useState } from 'react'
import { TodoProvider } from '../contexts/TodoContext'
import { TodoForm, TodoItem } from './index.js'

function TaskRating({ todo, onRate }) {
    const disabled = !todo.completed
    return (
        <div className="flex items-center gap-1">
            {[1,2,3,4,5].map((star) => (
                <button
                    key={star}
                    className={`text-xl ${todo.rating >= star ? 'text-yellow-400' : 'text-gray-300'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:scale-110'} transition-transform`}
                    onClick={() => !disabled && onRate(todo.id, star)}
                    disabled={disabled}
                    aria-label={`Rate ${star} star`}
                    title={disabled ? 'Mark complete to rate' : `Rate ${star}`}
                >
                    ★
                </button>
            ))}
        </div>
    )
}

function TaskSummary({ todos }) {
    const grouped = useMemo(() => {
        const result = { 5: [], 4: [], 3: [], 2: [], 1: [] }
        todos.filter(t => t.completed && t.rating).forEach(t => {
            result[t.rating].push(t)
        })
        return result
    }, [todos])

    const hasAny = Object.values(grouped).some(arr => arr.length > 0)

    if (!hasAny) {
        return (
            <div className="text-sm text-gray-300">
                No rated completed tasks yet.
            </div>
        )
    }

    return (
        <div className="w-full bg-white/10 rounded-xl p-4 border border-white/10">
            <h3 className="text-lg font-semibold mb-3">Daily Summary by Rating</h3>
            <div className="grid md:grid-cols-3 gap-4">
                {[5,4,3,2,1].map(star => (
                    <div key={star} className="bg-white/5 rounded-lg p-3">
                        <div className="flex items-center gap-1 mb-2">
                            {Array.from({ length: star }).map((_, i) => (
                                <span key={i} className="text-yellow-400">★</span>
                            ))}
                            {Array.from({ length: 5 - star }).map((_, i) => (
                                <span key={i} className="text-gray-500">★</span>
                            ))}
                            <span className="ml-2 text-xs text-gray-300">{grouped[star].length} task(s)</span>
                        </div>
                        <ul className="space-y-1">
                            {grouped[star].map(t => (
                                <li key={t.id} className="text-sm text-gray-100 truncate">• {t.todo}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default function TodoRatingApp() {
    const [todos, setTodos] = useState([])
    const [ratingFilter, setRatingFilter] = useState(0)

    const addTodo = (todo) => {
        setTodos((prev) => [{ id: Date.now(), rating: 0, completedAt: null, ...todo }, ...prev])
    }

    const updateTodo = (id, todo) => {
        setTodos((prev) => prev.map((prevTodo) => (prevTodo.id === id ? todo : prevTodo)))
    }

    const removeTodo = (id) => {
        setTodos((prev) => prev.filter((todo) => todo.id !== id))
    }

    const toggleTodo = (id) => {
        setTodos((prev) => prev.map((prevTodo) => prevTodo.id === id
            ? { ...prevTodo, completed: !prevTodo.completed, completedAt: !prevTodo.completed ? Date.now() : null }
            : prevTodo))
    }

    const rateTodo = (id, rating) => {
        setTodos((prev) => prev.map(t => t.id === id ? { ...t, rating } : t))
    }

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('todos'))
        if (stored && Array.isArray(stored)) setTodos(stored)
    }, [])

    useEffect(() => {
        localStorage.setItem('todos', JSON.stringify(todos))
    }, [todos])

    const filteredTodos = useMemo(() => {
        if (!ratingFilter) return todos
        return todos.filter(t => (t.rating || 0) === ratingFilter)
    }, [todos, ratingFilter])

    const ratedTasks = useMemo(() => todos.filter(t => t.completed && t.rating), [todos])

    return (
        <TodoProvider value={{ todos, addTodo, updateTodo, removeTodo, toggleTodo }}>
            <div className="bg-[#172842] min-h-[60vh] py-6">
                <div className="w-full max-w-2xl mx-auto shadow-md rounded-lg px-4 py-3 text-white">
                    <h2 className="text-2xl font-bold text-center mb-6">Manage Your Todos</h2>
                    <div className="mb-4">
                        <TodoForm />
                    </div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="text-sm text-gray-200">Filter by rating</div>
                        <div className="flex items-center gap-1" role="radiogroup" aria-label="Filter tasks by rating">
                            <button onClick={() => setRatingFilter(0)} className={`px-2 py-1 rounded border text-sm ${ratingFilter===0?'bg-white/20 border-white/30':'bg-white/10 border-white/20 hover:bg-white/15'}`}>All</button>
                            {[1,2,3,4,5].map(star => (
                                <button key={star} onClick={() => setRatingFilter(star)} aria-pressed={ratingFilter===star} className={`px-2 py-1 rounded border text-sm ${ratingFilter===star?'bg-white/20 border-white/30':'bg-white/10 border-white/20 hover:bg-white/15'}`} aria-label={`Show ${star}-star tasks`}>
                                    {Array.from({length:star}).map((_,i)=>(<span key={i} className="text-yellow-400">★</span>))}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col gap-3">
                        {filteredTodos.map((todo) => (
                            <div key={todo.id} className="w-full">
                                <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                        <TodoItem todo={todo} />
                                    </div>
                                    <TaskRating todo={todo} onRate={rateTodo} />
                                </div>
                            </div>
                        ))}
                        {filteredTodos.length === 0 && (
                            <div className="text-sm text-gray-300">No tasks match this filter.</div>
                        )}
                    </div>
                    <div className="mt-8 space-y-4">
                        <TaskSummary todos={todos} />
                        <div className="w-full bg-white/10 rounded-xl p-4 border border-white/10">
                            <h3 className="text-lg font-semibold mb-3">Rated Tasks</h3>
                            <ul className="divide-y divide-white/10">
                                {ratedTasks.map(t => (
                                    <li key={t.id} className="py-2 flex items-center justify-between">
                                        <span className="truncate pr-3">{t.todo}</span>
                                        <span aria-label={`${t.rating} star rating`}>
                                            {[1,2,3,4,5].map(s => (<span key={s} className={`${(t.rating||0) >= s ? 'text-yellow-400':'text-gray-500'}`}>★</span>))}
                                        </span>
                                    </li>
                                ))}
                                {ratedTasks.length === 0 && <li className="py-2 text-sm text-gray-300">No rated tasks yet.</li>}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </TodoProvider>
    )
}


