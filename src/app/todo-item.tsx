'use client'

import { useTransition } from 'react'
import { toggleTodo, deleteTodo } from './actions'
import { Trash2, CheckCircle, Circle, Loader2 } from 'lucide-react'

interface TodoItemProps {
  todo: {
    id: string
    title: string
    is_completed: boolean
  }
}

export default function TodoItem({ todo }: TodoItemProps) {
  const [isPendingToggle, startTransitionToggle] = useTransition()
  const [isPendingDelete, startTransitionDelete] = useTransition()

  const handleToggle = () => {
    startTransitionToggle(async () => {
      await toggleTodo(todo.id, !todo.is_completed)
    })
  }

  const handleDelete = () => {
    if (confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
      startTransitionDelete(async () => {
        await deleteTodo(todo.id)
      })
    }
  }

  const isUpdating = isPendingToggle || isPendingDelete

  return (
    <div
      className={`flex items-center justify-between p-4 bg-zinc-900/40 backdrop-blur-md border border-zinc-800/80 rounded-2xl hover:border-violet-500/40 hover:bg-zinc-900/60 transition-all duration-300 group ${
        todo.is_completed ? 'opacity-60 bg-zinc-950/20' : ''
      } ${isUpdating ? 'pointer-events-none opacity-40' : ''}`}
    >
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        <button
          onClick={handleToggle}
          disabled={isUpdating}
          className="flex-shrink-0 text-zinc-500 hover:text-violet-500 transition-colors focus:outline-none cursor-pointer"
        >
          {isPendingToggle ? (
            <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
          ) : todo.is_completed ? (
            <CheckCircle className="w-5 h-5 text-violet-500 fill-violet-500/10" />
          ) : (
            <Circle className="w-5 h-5 text-zinc-600 hover:text-zinc-400" />
          )}
        </button>
        
        <span
          className={`text-sm md:text-base font-medium truncate select-none transition-all duration-300 ${
            todo.is_completed
              ? 'line-through text-zinc-500 decoration-zinc-600'
              : 'text-zinc-200'
          }`}
        >
          {todo.title}
        </span>
      </div>

      <button
        onClick={handleDelete}
        disabled={isUpdating}
        className="flex-shrink-0 text-zinc-500 hover:text-red-500 p-2 rounded-xl hover:bg-zinc-800/50 transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-1 focus:ring-red-500/30 cursor-pointer"
      >
        {isPendingDelete ? (
          <Loader2 className="w-4.5 h-4.5 animate-spin text-red-500" />
        ) : (
          <Trash2 className="w-4.5 h-4.5" />
        )}
      </button>
    </div>
  )
}
