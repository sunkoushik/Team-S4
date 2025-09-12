import React, { useState } from 'react'
import { useTodo } from '../contexts/TodoContext';

function TodoItem({ todo }) {

    const [isTodoEditable, setIsTodoEditable] = useState(false)
    const [todoMsg, setTodoMsg] = useState(todo.todo)
    const {updateTodo, removeTodo, toggleTodo} = useTodo()
    const editTodo = () => {
      updateTodo(todo.id, {...todo, todo: todoMsg})
      setIsTodoEditable(false)
    }

    const toggleCompleted = () => {
      toggleTodo(todo.id)
    }

    

    return (
        <div
  className={`flex items-center border border-gray-200 rounded-2xl px-5 py-3 gap-x-4 shadow-lg bg-white/50 backdrop-blur-md transition-all duration-300 animate-slide-in ${
    todo.completed ? "opacity-60" : "opacity-100"
  }`}
>
  {/* Checkbox */}
  <input
    type="checkbox"
    className="w-5 h-5 accent-green-500 cursor-pointer scale-100 transition-transform duration-200 hover:scale-110"
    checked={todo.completed}
    onChange={toggleCompleted}
  />

  {/* Todo Text Input */}
  <input
    type="text"
    className={`flex-1 bg-transparent text-base text-gray-700 font-medium outline-none transition-all duration-300 rounded-lg ${
      isTodoEditable
        ? "border border-gray-300 bg-white/80 px-3 py-1 shadow-inner"
        : "border-none"
    } ${todo.completed ? "line-through text-gray-500" : ""}`}
    value={todoMsg}
    onChange={(e) => setTodoMsg(e.target.value)}
    readOnly={!isTodoEditable}
  />

  {/* Edit/Save Button */}
  <button
    className="w-9 h-9 text-xl rounded-full border border-gray-300 bg-white text-blue-500 hover:bg-blue-100 hover:text-blue-600 transition-transform duration-200 hover:scale-110 disabled:opacity-40"
    onClick={() => {
      if (todo.completed) return;
      if (isTodoEditable) {
        editTodo();
      } else setIsTodoEditable((prev) => !prev);
    }}
    disabled={todo.completed}
    title={isTodoEditable ? "Save" : "Edit"}
  >
    {isTodoEditable ? "💾" : "✏️"}
  </button>

  {/* Delete Button */}
  <button
    className="w-9 h-9 text-xl rounded-full border border-gray-300 bg-white text-red-500 hover:bg-red-100 hover:text-red-600 transition-transform duration-200 hover:scale-110"
    onClick={() => removeTodo(todo.id)}
    title="Delete"
  >
    ❌
  </button>
</div>


    );
}

export default TodoItem;
