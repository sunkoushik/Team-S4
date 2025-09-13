import { useState } from 'react'
import { TodoRatingApp, NotesOrganizer, ReminderApp } from './components/index.js'

function App() {
  const [tab, setTab] = useState('todos')

  return (
    <div className="bg-[#0b1220] min-h-screen py-8">
      <div className="w-full max-w-6xl mx-auto px-4 text-white">
        <h1 className="text-3xl font-bold text-center mb-6">Student Productivity Dashboard</h1>

        <div className="flex flex-wrap gap-2 justify-center mb-6">
          <button onClick={() => setTab('todos')} className={`px-4 py-2 rounded-lg border ${tab==='todos' ? 'bg-blue-600 border-blue-500' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}>To-Do + Rating</button>
          <button onClick={() => setTab('notes')} className={`px-4 py-2 rounded-lg border ${tab==='notes' ? 'bg-blue-600 border-blue-500' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}>Notes Organizer</button>
          <button onClick={() => setTab('reminders')} className={`px-4 py-2 rounded-lg border ${tab==='reminders' ? 'bg-blue-600 border-blue-500' : 'bg-white/10 border-white/20 hover:bg-white/20'}`}>Reminders</button>
        </div>

        {tab === 'todos' && <TodoRatingApp />}
        {tab === 'notes' && <NotesOrganizer />}
        {tab === 'reminders' && <ReminderApp />}
      </div>
    </div>
  )
}

export default App
