// app/page.tsx
// Root route – just bounce to login
import { redirect } from 'next/navigation'
export default function Home() {
  redirect('/login')
}
