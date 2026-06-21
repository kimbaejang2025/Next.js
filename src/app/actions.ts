'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

// Thêm mới Todo
export async function addTodo(formData: FormData) {
  const title = formData.get('title') as string
  if (!title || title.trim() === '') return

  const supabase = await createClient()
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
  const supabase = await createClient()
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
  const supabase = await createClient()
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
