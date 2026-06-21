'use client'

import { useState } from 'react'
import TodoItem from './todo-item'
import { Search, ClipboardList } from 'lucide-react'

interface Todo {
  id: string
  title: string
  is_completed: boolean
  created_at: string
}

interface TodoListProps {
  initialTodos: Todo[]
}

export default function TodoList({ initialTodos }: TodoListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  // Filter and search todos
  const filteredTodos = initialTodos.filter((todo) => {
    const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase())
    if (filter === 'active') return matchesSearch && !todo.is_completed
    if (filter === 'completed') return matchesSearch && todo.is_completed
    return matchesSearch
  })

  const totalCount = initialTodos.length
  const completedCount = initialTodos.filter((todo) => todo.is_completed).length
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Progress Card */}
      <div className="p-6 bg-zinc-900/30 backdrop-blur-md border border-zinc-800/80 rounded-3xl space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider">Tiến trình công việc</h3>
            <p className="text-zinc-300 text-sm mt-0.5">
              {completedCount} trên {totalCount} việc đã hoàn thành
            </p>
          </div>
          <span className="text-2xl font-black text-violet-500">{progressPercent}%</span>
        </div>
        <div className="w-full bg-zinc-800/50 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-violet-600 to-indigo-500 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="space-y-3">
        {/* Search */}
        <div className="relative flex items-center bg-zinc-900/40 border border-zinc-800/80 rounded-2xl focus-within:border-zinc-700/80 transition-all duration-300">
          <Search className="absolute left-4 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Tìm kiếm công việc..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-transparent text-zinc-200 placeholder-zinc-500 focus:outline-none text-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1 bg-zinc-900/30 p-1 rounded-xl border border-zinc-800/40">
          {(['all', 'active', 'completed'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg capitalize transition-all duration-200 cursor-pointer ${
                filter === type
                  ? 'bg-zinc-800 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {type === 'all' ? 'Tất cả' : type === 'active' ? 'Đang làm' : 'Đã xong'}
            </button>
          ))}
        </div>
      </div>

      {/* Todo Items List */}
      <div className="space-y-2">
        {filteredTodos.length > 0 ? (
          filteredTodos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-16 bg-zinc-900/10 border border-dashed border-zinc-800/60 rounded-3xl p-6">
            <div className="p-4 bg-zinc-900/40 border border-zinc-800/50 rounded-2xl mb-4">
              <ClipboardList className="w-8 h-8 text-zinc-650" />
            </div>
            <h3 className="text-zinc-400 font-semibold text-sm">
              {searchQuery ? 'Không tìm thấy kết quả' : 'Không có công việc nào'}
            </h3>
            <p className="text-zinc-500 text-xs mt-1 max-w-xs">
              {searchQuery
                ? 'Hãy thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc.'
                : 'Bắt đầu ngày mới bằng cách thêm một công việc cần hoàn thành ở phía trên!'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
