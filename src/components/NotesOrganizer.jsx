import React, { useEffect, useMemo, useState } from 'react'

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

export default function NotesOrganizer() {
    const [folders, setFolders] = useLocalStorage('notes_folders', [
        { id: 'inbox', name: 'Inbox' }
    ])
    const [notes, setNotes] = useLocalStorage('notes_items', [])
    const [selectedFolderId, setSelectedFolderId] = useState('inbox')
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [newFolderName, setNewFolderName] = useState('')

    const notesByFolder = useMemo(() => notes.filter(n => (n.folderId || 'inbox') === selectedFolderId), [notes, selectedFolderId])

    const addFolder = () => {
        const name = newFolderName.trim()
        if (!name) return
        const id = `${Date.now()}`
        setFolders(prev => [...prev, { id, name }])
        setNewFolderName('')
    }

    const addNote = (e) => {
        e.preventDefault()
        const t = title.trim()
        const d = description.trim()
        if (!t && !d) return
        const note = { id: Date.now(), title: t, description: d, folderId: selectedFolderId || 'inbox' }
        setNotes(prev => [note, ...prev])
        setTitle('')
        setDescription('')
    }

    const onDragStart = (e, noteId) => {
        e.dataTransfer.setData('text/plain', String(noteId))
    }

    const onDropToFolder = (e, folderId) => {
        const noteId = parseInt(e.dataTransfer.getData('text/plain'))
        setNotes(prev => prev.map(n => n.id === noteId ? { ...n, folderId } : n))
    }

    const allowDrop = (e) => e.preventDefault()

    const updateNoteField = (id, field, value) => {
        setNotes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n))
    }

    const removeNote = (id) => setNotes(prev => prev.filter(n => n.id !== id))

    return (
        <div className="min-h-[60vh] bg-[#0f172a] text-white rounded-xl overflow-hidden">
            <div className="grid grid-cols-12">
                <aside className="col-span-12 md:col-span-3 bg-white/5 border-r border-white/10 p-4 space-y-3">
                    <h3 className="text-lg font-semibold mb-2">Folders</h3>
                    <div className="space-y-2">
                        {folders.map(f => (
                            <div
                                key={f.id}
                                onClick={() => setSelectedFolderId(f.id)}
                                onDragOver={allowDrop}
                                onDrop={(e) => onDropToFolder(e, f.id)}
                                className={`px-3 py-2 rounded-lg cursor-pointer border ${selectedFolderId === f.id ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/10 hover:bg-white/5'}`}
                                title="Drop notes here"
                            >
                                {f.name}
                            </div>
                        ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                        <input
                            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none placeholder-gray-300"
                            placeholder="New folder name"
                            value={newFolderName}
                            onChange={(e) => setNewFolderName(e.target.value)}
                        />
                        <button onClick={addFolder} className="px-3 py-2 bg-green-500 hover:bg-green-600 rounded-lg">Add</button>
                    </div>
                </aside>
                <main className="col-span-12 md:col-span-9 p-4">
                    <h3 className="text-lg font-semibold mb-3">Notes</h3>
                    <form onSubmit={addNote} className="mb-4 grid gap-2">
                        <input
                            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none placeholder-gray-300"
                            placeholder="Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                        <textarea
                            className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none placeholder-gray-300 min-h-[90px]"
                            placeholder="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <div className="flex items-center gap-2">
                            <button type="submit" className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg">Add Note</button>
                            {!selectedFolderId && <span className="text-xs text-red-300">No folder selected</span>}
                        </div>
                    </form>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {notesByFolder.map(n => (
                            <div
                                key={n.id}
                                draggable
                                onDragStart={(e) => onDragStart(e, n.id)}
                                className="bg-white/10 border border-white/20 rounded-xl p-3 shadow hover:shadow-lg cursor-grab active:cursor-grabbing"
                                title="Drag me to a folder"
                            >
                                <input
                                    className="w-full bg-transparent border-b border-white/20 focus:border-white/40 outline-none font-semibold mb-2"
                                    value={n.title}
                                    placeholder="Untitled"
                                    onChange={(e) => updateNoteField(n.id, 'title', e.target.value)}
                                    aria-label="Edit note title"
                                />
                                <textarea
                                    className="w-full bg-transparent border border-white/20 focus:border-white/40 rounded-lg p-2 text-sm text-gray-200 whitespace-pre-wrap break-words min-h-[80px]"
                                    value={n.description}
                                    placeholder="Write something..."
                                    onChange={(e) => updateNoteField(n.id, 'description', e.target.value)}
                                    aria-label="Edit note description"
                                />
                                <div className="flex justify-end mt-2">
                                    <button onClick={() => removeNote(n.id)} className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded-lg text-sm">Delete</button>
                                </div>
                            </div>
                        ))}
                        {notesByFolder.length === 0 && (
                            <div className="text-sm text-gray-300">No notes in this folder.</div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    )
}


