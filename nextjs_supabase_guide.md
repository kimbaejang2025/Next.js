# Hướng dẫn chi tiết: Tạo Web App Full-stack với Next.js (App Router) + Supabase

Tài liệu này cung cấp hướng dẫn từng bước để xây dựng một ứng dụng Todo List đơn giản nhưng hoàn chỉnh về mặt kiến trúc: hỗ trợ xem, thêm, sửa, xóa công việc, kết nối cơ sở dữ liệu thời gian thực và quản lý bảo mật dữ liệu. Cuối cùng, tài liệu hướng dẫn cách đẩy mã nguồn lên GitHub và triển khai (deploy) lên Vercel.

---

## Mục lục
1. [Chuẩn bị và thiết lập Supabase](#1-chuẩn-bị-và-thiết-lập-supabase)
2. [Khởi tạo dự án Next.js](#2-khởi-tạo-dự-án-nextjs)
3. [Cấu hình Supabase Client trong Next.js (@supabase/ssr)](#3-cấu-hình-supabase-client-trong-nextjs-supabasessr)
4. [Tạo database schema & RLS (Row Level Security)](#4-tạo-database-schema-rls-row-level-security)
5. [Xây dựng ứng dụng Todo List (Server Components & Server Actions)](#5-xây-dựng-ứng-dụng-todo-list-server-components-server-actions)
6. [Đẩy dự án lên GitHub](#6-đẩy-dự-án-lên-github)
7. [Triển khai lên Vercel](#7-triển-khai-lên-vercel)

---

## 1. Chuẩn bị và thiết lập Supabase

Supabase đóng vai trò là Backend-as-a-Service (BaaS), cung cấp cơ sở dữ liệu Postgres, xác thực người dùng (Auth) và API RESTful tự động.

### Bước 1.1: Tạo tài khoản và dự án mới
1. Truy cập [Supabase](https://supabase.com/) và đăng nhập (bằng tài khoản GitHub).
2. Nhấp vào **New Project**.
3. Chọn Organization của bạn.
4. Điền các thông tin dự án:
   - **Name**: `nextjs-supabase-todo`
   - **Database Password**: Nhập mật khẩu bảo mật (hãy lưu lại mật khẩu này).
   - **Region**: Chọn vùng gần bạn nhất (ví dụ: `Singapore - ap-southeast-1` để có độ trễ thấp nhất).
   - **Pricing Plan**: Chọn **Free** (Miễn phí).
5. Nhấp **Create new project** và đợi khoảng 1-2 phút để Supabase khởi tạo cơ sở dữ liệu.

### Bước 1.2: Lấy thông tin kết nối API (API Credentials)
Khi dự án được tạo xong, bạn sẽ được chuyển đến trang Dashboard.
1. Điều hướng đến **Project Settings** (biểu tượng bánh răng ở thanh bên trái) -> chọn **API**.
2. Tìm và sao chép hai giá trị sau:
   - **Project URL** (ví dụ: `https://xxxxxx.supabase.co`)
   - **anon public** key (API key công khai, an toàn khi sử dụng ở phía Client).

---

## 2. Khởi tạo dự án Next.js

Chúng ta sẽ khởi tạo một dự án Next.js mới sử dụng **App Router**, **TypeScript**, và **Tailwind CSS**.

### Bước 2.1: Chạy lệnh khởi tạo ứng dụng
Mở terminal tại thư mục bạn muốn lưu trữ mã nguồn và chạy lệnh:

```bash
npx create-next-app@latest nextjs-supabase-todo
```

Khi được hỏi cấu hình, hãy chọn như sau:
* `Would you like to use TypeScript?` » **Yes**
* `Would you like to use ESLint?` » **Yes**
* `Would you like to use Tailwind CSS?` » **Yes**
* `Would you like to use src/ directory?` » **Yes** (Khuyên dùng để cấu trúc dự án sạch sẽ hơn)
* `Would you like to use App Router? (recommended)` » **Yes**
* `Would you like to customize the default import alias (@/*)?` » **No**

Di chuyển vào thư mục vừa tạo:
```bash
cd nextjs-supabase-todo
```

### Bước 2.2: Cài đặt các thư viện cần thiết
Cài đặt thư viện của Supabase dành cho Next.js hỗ trợ SSR (Server-Side Rendering):

```bash
npm install @supabase/ssr @supabase/supabase-js lucide-react
```
*(Chúng ta cài đặt `lucide-react` để sử dụng một số icon đẹp cho giao diện).*

### Bước 2.3: Thiết lập biến môi trường
Tạo tệp `.env.local` tại thư mục gốc của dự án Next.js để lưu trữ thông tin kết nối Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```
> [!IMPORTANT]
> Hãy thay thế `https://your-project-url.supabase.co` và `your-anon-public-key` bằng giá trị thực tế bạn đã lấy ở **Bước 1.2**. Tệp `.env.local` sẽ được Git tự động bỏ qua nhờ tệp `.gitignore` mặc định của Next.js.

---

## 3. Cấu hình Supabase Client trong Next.js (@supabase/ssr)

Next.js App Router chạy trên cả Server (Server Components, Route Handlers, Server Actions) và Client (Client Components). Do đó, chúng ta cần cấu hình Supabase Client phù hợp cho từng môi trường để xử lý cookie tự động cho xác thực (Authentication).

Tạo thư mục `src/utils/supabase` và các tệp cấu hình sau:

### 3.1. Supabase Client cho Client Components (`src/utils/supabase/client.ts`)
Tệp này dùng để tạo client gọi API trực tiếp từ trình duyệt của người dùng.

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### 3.2. Supabase Client cho Server Components và Server Actions (`src/utils/supabase/server.ts`)
Tệp này dùng để gọi API từ phía Server của Next.js, có khả năng đọc và ghi cookies để duy trì trạng thái đăng nhập của người dùng.

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Có thể bỏ qua lỗi này nếu phương thức được gọi từ một Server Component
            // vốn không được phép thay đổi cookies trực tiếp.
          }
        },
      },
    }
  )
}
```

### 3.3. Middleware để tự động cập nhật session (`src/middleware.ts`)
Tạo một tệp `middleware.ts` ở thư mục `src/` (bên ngoài `app/`) để tự động làm mới session của Supabase thông qua cookie trước khi tải trang.

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Làm mới session
  await supabase.auth.getUser()

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Khớp tất cả các đường dẫn yêu cầu ngoại trừ:
     * - _next/static (tệp tĩnh)
     * - _next/image (tối ưu hóa hình ảnh)
     * - favicon.ico (tệp biểu tượng)
     * - các tệp mở rộng (svg, png, jpg, jpeg, gif, webp)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

---

## 4. Tạo database schema & RLS (Row Level Security)

Tiếp theo, chúng ta cần thiết lập bảng dữ liệu trên Supabase để lưu trữ danh sách việc cần làm (Todos).

### Bước 4.1: Tạo bảng `todos`
1. Tại giao diện quản lý Supabase, chọn mục **SQL Editor** ở thanh công cụ bên trái.
2. Nhấp chọn **New Query** (Truy vấn mới).
3. Dán đoạn mã SQL dưới đây vào trình soạn thảo và nhấp **Run**:

```sql
-- Tạo bảng todos
create table todos (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  is_completed boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Bật tính năng Row Level Security (RLS) để bảo vệ bảng dữ liệu
alter table todos enable row level security;

-- Tạo chính sách (Policies) cho phép tất cả mọi người đọc/ghi (cho ứng dụng Todo đơn giản không đăng nhập)
-- Sau này nếu cần phân quyền theo tài khoản đăng nhập, bạn có thể chỉnh sửa lại các chính sách này.
create policy "Cho phép xem tất cả mọi người" on todos
  for select using (true);

create policy "Cho phép chèn cho tất cả mọi người" on todos
  for insert with check (true);

create policy "Cho phép cập nhật cho tất cả mọi người" on todos
  for update using (true);

create policy "Cho phép xóa cho tất cả mọi người" on todos
  for delete using (true);
```

> [!NOTE]
> Bảng dữ liệu này cực kỳ đơn giản cho mục đích thử nghiệm: bất kỳ ai cũng có thể đọc/ghi dữ liệu của dự án. Nếu bạn muốn ứng dụng hoạt động theo dạng đăng nhập của cá nhân, bạn có thể thêm cột `user_id uuid references auth.users` và đổi chính sách RLS thành `using (auth.uid() = user_id)`.

---

## 5. Xây dựng ứng dụng Todo List

Chúng ta sẽ thiết kế một trang Todo đơn giản nhưng có thiết kế cao cấp, sử dụng **React Server Components** để tải dữ liệu trực tiếp từ Database (không cần gọi qua API route trung gian) và **Server Actions** để thực hiện các thao tác thêm, sửa, xóa dữ liệu.

### Bước 5.1: Thiết lập cấu hình cơ bản cho Tailwind CSS
Hãy kiểm tra tệp `src/app/globals.css` để đảm bảo Tailwind hoạt động bình thường. Thay thế toàn bộ nội dung tệp bằng đoạn CSS sau để có giao diện hiện đại, sử dụng gradient và hiệu ứng kính mờ (glassmorphism):

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --card-foreground: 0 0% 98%;
  --popover: 240 10% 3.9%;
  --popover-foreground: 0 0% 98%;
  --primary: 263.4 70% 50.4%;
  --primary-foreground: 210 20% 98%;
  --secondary: 240 3.7% 15.9%;
  --secondary-foreground: 0 0% 98%;
  --muted: 240 3.7% 15.9%;
  --muted-foreground: 240 5% 64.9%;
  --accent: 240 3.7% 15.9%;
  --accent-foreground: 0 0% 98%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 0 0% 98%;
  --border: 240 3.7% 15.9%;
  --input: 240 3.7% 15.9%;
  --ring: 263.4 70% 50.4%;
  --radius: 0.75rem;
}

body {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: ui-sans-serif, system-ui, sans-serif;
  min-height: 100vh;
}
```

### Bước 5.2: Viết các Server Actions xử lý logic (`src/app/actions.ts`)
Tạo một tệp `src/app/actions.ts` để lưu trữ các hàm thực thi trực tiếp trên server:

```typescript
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Thêm mới Todo
export async function addTodo(formData: FormData) {
  const title = formData.get('title') as string
  if (!title || title.trim() === '') return

  const supabase = createClient()
  const { error } = await supabase
    .from('todos')
    .insert([{ title: title.trim(), is_completed: false }])

  if (error) {
    console.error('Lỗi khi thêm todo:', error.message)
    return
  }

  // Yêu cầu Next.js xóa cache của trang chủ để cập nhật dữ liệu mới lập tức
  revalidatePath('/')
}

// Cập nhật trạng thái Todo (Hoàn thành / Chưa hoàn thành)
export async function toggleTodo(id: string, isCompleted: boolean) {
  const supabase = createClient()
  const { error } = await supabase
    .from('todos')
    .update({ is_completed: isCompleted })
    .eq('id', id)

  if (error) {
    console.error('Lỗi khi cập nhật todo:', error.message)
    return
  }

  revalidatePath('/')
}

// Xóa Todo
export async function deleteTodo(id: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Lỗi khi xóa todo:', error.message)
    return
  }

  revalidatePath('/')
}
```

### Bước 5.3: Tạo Component Todo Item có khả năng tương tác phía Client (`src/app/todo-item.tsx`)
Vì trạng thái "hoàn thành" và hành động "xóa" cần các sự kiện từ người dùng (onClick, onChange), chúng ta cần một Client Component nhỏ:

```typescript
'use client'

import { toggleTodo, deleteTodo } from './actions'
import { Trash2 } from 'lucide-react'

interface TodoItemProps {
  todo: {
    id: string
    title: string
    is_completed: boolean
  }
}

export default function TodoItem({ todo }: TodoItemProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl hover:border-violet-500/50 transition-all duration-300 group">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={todo.is_completed}
          onChange={async (e) => {
            // Gọi Server Action trực tiếp từ phía client
            await toggleTodo(todo.id, e.target.checked)
          }}
          className="w-5 h-5 accent-violet-600 rounded-md border-zinc-700 bg-zinc-800 text-violet-600 focus:ring-violet-500 focus:ring-offset-zinc-900 cursor-pointer"
        />
        <span
          className={`text-base transition-all duration-300 ${
            todo.is_completed
              ? 'line-through text-zinc-500'
              : 'text-zinc-200'
          }`}
        >
          {todo.title}
        </span>
      </div>

      <button
        onClick={async () => {
          if (confirm('Bạn có chắc chắn muốn xóa công việc này không?')) {
            await deleteTodo(todo.id)
          }
        }}
        className="text-zinc-500 hover:text-red-500 p-2 rounded-lg hover:bg-zinc-800/80 transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
      >
        <Trash2 className="w-4.5 h-4.5" />
      </button>
    </div>
  )
}
```

### Bước 5.4: Thiết kế trang chủ chính (`src/app/page.tsx`)
Trang chủ sẽ là một React Server Component để lấy danh sách Todos từ database Supabase trực tiếp rồi hiển thị ra giao diện.

```typescript
import { createClient } from '@/utils/supabase/server'
import { addTodo } from './actions'
import TodoItem from './todo-item'
import { CheckSquare, Plus } from 'lucide-react'

// Cấu hình không cache trang này trên máy chủ (Dynamic Rendering)
export const revalidate = 0

export default async function Home() {
  const supabase = createClient()

  // Tải dữ liệu Todos trực tiếp trên server
  const { data: todos, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Lỗi khi tải danh sách todo:', error.message)
  }

  return (
    <main className="flex flex-col items-center justify-start min-h-screen px-4 py-16 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black">
      <div className="w-full max-w-lg space-y-8">
        
        {/* Tiêu đề ứng dụng */}
        <div className="flex items-center justify-center gap-3 text-center">
          <div className="p-3 bg-violet-600/10 rounded-2xl border border-violet-500/20">
            <CheckSquare className="w-8 h-8 text-violet-500" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Minimal Task
            </h1>
            <p className="text-sm text-zinc-400">
              Next.js + Supabase Full-stack App
            </p>
          </div>
        </div>

        {/* Biểu mẫu thêm mới Todo sử dụng Server Action */}
        <form
          action={addTodo}
          className="flex items-center gap-2 p-1.5 bg-zinc-900/60 border border-zinc-800 rounded-2xl focus-within:border-violet-500/80 transition-all duration-300 shadow-xl"
        >
          <input
            type="text"
            name="title"
            placeholder="Thêm một công việc mới..."
            required
            className="flex-1 px-4 py-3 bg-transparent text-zinc-100 placeholder-zinc-500 focus:outline-none text-sm md:text-base"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 px-5 py-3 bg-violet-600 hover:bg-violet-500 text-white font-medium rounded-xl transition-all duration-200 active:scale-95 shadow-lg shadow-violet-600/20"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Thêm</span>
          </button>
        </form>

        {/* Danh sách các Todo Items */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 px-1">
            Danh sách công việc ({todos?.length || 0})
          </h2>

          <div className="flex flex-col gap-2">
            {todos && todos.length > 0 ? (
              todos.map((todo) => (
                <TodoItem key={todo.id} todo={todo} />
              ))
            ) : (
              <div className="text-center py-12 bg-zinc-900/30 border border-dashed border-zinc-800 rounded-2xl">
                <p className="text-zinc-500 text-sm">Chưa có công việc nào cần hoàn thành.</p>
                <p className="text-zinc-600 text-xs mt-1">Hãy nhập công việc mới ở khung phía trên!</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  )
}
```

---

## 6. Đẩy dự án lên GitHub

Khi mã nguồn đã sẵn sàng ở máy tính của bạn, hãy đưa nó lên nền tảng GitHub.

1. **Khởi tạo local Git repository** (nếu chưa có):
   ```bash
   git init
   ```
2. **Thêm toàn bộ file vào staging**:
   ```bash
   git add .
   ```
3. **Commit lần đầu**:
   ```bash
   git commit -m "Initialize Next.js + Supabase Todo Webapp"
   ```
4. **Tạo Repository mới trên GitHub**:
   - Truy cập trang cá nhân của bạn trên [GitHub](https://github.com/) -> nhấp **New Repository**.
   - Điền tên Repo (ví dụ: `nextjs-supabase-todo`), không chọn thêm tệp README, `.gitignore` hay License (vì đã có sẵn trong mã nguồn Next.js).
   - Nhấp **Create repository**.
5. **Liên kết mã nguồn local với GitHub và push**:
   Chạy các lệnh hiển thị trên màn hình GitHub của bạn, ví dụ:
   ```bash
   git branch -M main
   git remote add origin https://github.com/ten-tai-khoan-github/nextjs-supabase-todo.git
   git push -u origin main
   ```

---

## 7. Triển khai lên Vercel

Vercel là dịch vụ lưu trữ đám mây tuyệt vời, được tối ưu hóa 100% cho các dự án chạy Next.js.

### Bước 7.1: Liên kết GitHub và tạo Project trên Vercel
1. Truy cập trang quản trị [Vercel](https://vercel.com/) và đăng nhập bằng tài khoản GitHub của bạn.
2. Tại màn hình Dashboard, nhấp chọn **Add New...** -> **Project**.
3. Danh sách các Repository từ GitHub sẽ hiện ra. Tìm dự án `nextjs-supabase-todo` và nhấp **Import**.

### Bước 7.2: Điền cấu hình và Biến Môi Trường (Environment Variables)
1. Mục **Framework Preset**: Vercel sẽ tự nhận diện là **Next.js**.
2. Mục **Root Directory**: Để mặc định `./` (thư mục gốc).
3. Mở rộng phần **Environment Variables** (Biến môi trường) và dán 2 giá trị giống hệt trong tệp `.env.local` của bạn:
   - **Tên**: `NEXT_PUBLIC_SUPABASE_URL` | **Giá trị**: `https://xxxxxx.supabase.co`
   - **Tên**: `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Giá trị**: `your-anon-public-key`
   - Nhấp **Add** để lưu từng biến môi trường.

### Bước 7.3: Kích hoạt triển khai (Deploy)
1. Sau khi điền xong biến môi trường, nhấp chọn nút **Deploy**.
2. Vercel sẽ tự động tải mã nguồn từ GitHub, cài đặt các package phụ thuộc, chạy quy trình build Next.js thành mã tĩnh tối ưu và phân phối lên máy chủ CDN.
3. Khi quá trình hoàn tất (thường mất khoảng 1 phút), bạn sẽ nhận được thông báo chúc mừng kèm theo một **đường dẫn URL công khai** dạng `https://nextjs-supabase-todo.vercel.app`.

---

## Kết luận & Hướng phát triển tiếp theo

Bằng cách sử dụng Server Components để đọc dữ liệu và Server Actions để ghi dữ liệu, bạn đã thiết lập một hệ thống full-stack mượt mà với hiệu suất cao và bảo mật cao mà không cần viết các endpoint API thủ công. 

**Để mở rộng ứng dụng:**
* **Thiết lập Đăng nhập (Auth)**: Sử dụng các hàm `supabase.auth.signUp()` và `supabase.auth.signInWithPassword()` để người dùng có tài khoản riêng, liên kết với cột `user_id` trong bảng `todos`.
* **Realtime**: Sử dụng kênh đăng ký Supabase Realtime Channel (`supabase.channel().subscribe()`) ở client component để tự động đồng bộ hóa giao diện khi có thiết bị khác thực hiện thay đổi.
