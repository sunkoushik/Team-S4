import React, { useState } from 'react'
import { useTodo } from '../contexts/TodoContext';

function TodoForm() {
    const [todo, setTodo] = useState("")
    const {addTodo} = useTodo()

    const add = (e) => {
      e.preventDefault()

      if (!todo) return

      addTodo({ todo, completed: false})
      setTodo("")
    }

  return (
    
<form
  onSubmit={add}
  className="flex w-full max-w-xl mx-auto shadow-lg rounded-2xl overflow-hidden bg-white/40 backdrop-blur-md border border-gray-200 transition-all duration-300 hover:shadow-2xl"
>
  <input
    type="text"
    placeholder="Write a task..."
    className="w-full px-4 py-3 text-gray-100 bg-transparent outline-none placeholder-gray-700 focus:ring-2 focus:ring-green-300 transition-all duration-200"
    value={todo}
    onChange={(e) => setTodo(e.target.value)}
  />
  <button
    type="submit"
    className="px-6 py-3 bg-green-500 hover:bg-green-600 active:scale-95 text-white font-semibold transition-all duration-200"
  >
    Add
  </button>
</form>




  );
}

export default TodoForm;