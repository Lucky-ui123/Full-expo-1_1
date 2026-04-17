import { redirect } from 'next/navigation';

export default function RootPage() {
  // Simple administrative redirect
  redirect('/dashboard');
}
