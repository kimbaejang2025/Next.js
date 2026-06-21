import { createClient } from '@/utils/supabase/server'
import { addTodo } from './actions'
import TodoList from './todo-list'
import { CheckSquare, Plus, AlertTriangle, ExternalLink } from 'lucide-react'

export const revalidate = 0

interface Todo {
  id: string
  title: string
  is_completed: boolean
  created_at: string
}

export default async function Home() {
  let todos: Todo[] = []
  let configError = false
  let dbError = ''

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      dbError = error.message
    } else {
      todos = (data as Todo[]) || []
    }
  } catch (err: any) {
    console.error('Error initializing Supabase client:', err)
    configError = true
  }

  // Check if credentials are placeholders or empty
  const isConfigured = 
    !configError && 
    !dbError && 
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-url.supabase.co' && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your-anon-public-key'

  return (
    <main className="flex flex-col items-center justify-start min-h-screen px-4 py-16 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black">
      <div className="w-full max-w-lg space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-center gap-3 text-center">
          <div className="p-3 bg-violet-600/10 rounded-2xl border border-violet-500/20 shadow-lg shadow-violet-500/5">
            <CheckSquare className="w-8 h-8 text-violet-500" />
          </div>
          <div className="text-left">
            <h1 className="text-3xl font-extrabold tracking-tight text-white bg-clip-text bg-gradient-to-r from-white to-zinc-400">
              Minimal Task
            </h1>
            <p className="text-sm text-zinc-400 font-medium">
              Next.js + Supabase Full-stack App
            </p>
          </div>
        </div>

        {/* Configuration Warning Alert */}
        {!isConfigured && (
          <div className="p-5 bg-amber-500/10 border border-amber-500/25 rounded-2xl space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-amber-400 text-sm font-semibold">Chưa cấu hình Supabase</h3>
                <p className="text-amber-500/80 text-xs mt-1 leading-relaxed">
                  Ứng dụng cần thông tin kết nối Database. Vui lòng thiết lập các biến môi trường trong tệp <code className="px-1 py-0.5 bg-zinc-900/60 text-amber-300 rounded border border-zinc-800">.env.local</code> ở thư mục gốc của bạn.
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-amber-500/10 flex justify-between items-center text-xs">
              <span className="text-zinc-500">Mã lỗi: {dbError ? 'DATABASE_ERROR' : 'MISSING_ENV_KEYS'}</span>
              <a
                href="#huong-dan"
                className="text-amber-400 hover:text-amber-300 font-medium inline-flex items-center gap-1 transition-colors"
              >
                Xem hướng dẫn schema <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Add Todo Form */}
        <form
          action={addTodo}
          className={`flex items-center gap-2 p-1.5 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl focus-within:border-violet-500/80 transition-all duration-300 shadow-2xl ${
            !isConfigured ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          <input
            type="text"
            name="title"
            placeholder={isConfigured ? "Thêm một công việc mới..." : "Vui lòng cấu hình Database trước..."}
            required
            disabled={!isConfigured}
            className="flex-1 px-4 py-3 bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none text-sm md:text-base"
          />
          <button
            type="submit"
            disabled={!isConfigured}
            className="flex items-center justify-center gap-1.5 px-5 py-3 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-all duration-200 active:scale-95 shadow-lg shadow-violet-600/20 disabled:bg-zinc-850 disabled:text-zinc-500 disabled:shadow-none cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Thêm</span>
          </button>
        </form>

        {/* Todo List and Containers */}
        {isConfigured ? (
          <TodoList initialTodos={todos} />
        ) : (
          <div className="text-center py-12 bg-zinc-900/10 border border-dashed border-zinc-800/60 rounded-3xl p-6">
            <p className="text-zinc-550 text-sm">Danh sách trống do chưa có kết nối database.</p>
          </div>
        )}

        {/* Schema Help Box at the bottom */}
        <div id="huong-dan" className="pt-8 border-t border-zinc-900 space-y-4">
          <h4 className="text-zinc-400 text-xs font-semibold uppercase tracking-wider text-center">SQL Database Schema Setup</h4>
          <div className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-4 space-y-2 text-xs font-mono text-zinc-400 overflow-x-auto">
            <p className="text-zinc-500">// Run this in Supabase SQL Editor:</p>
            <pre className="text-zinc-300">
{`create table todos (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  is_completed boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table todos enable row level security;

create policy "Allow select for all" on todos for select using (true);
create policy "Allow insert for all" on todos for insert with check (true);
create policy "Allow update for all" on todos for update using (true);
create policy "Allow delete for all" on todos for delete using (true);`}
            </pre>
          </div>
        </div>

      </div>
    </main>
  )
}
