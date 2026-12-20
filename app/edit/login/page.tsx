import Link from "next/link";
import LoginForm from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="wrap section">
      <Link href="/">Teachers Connect</Link>
      <h1>Content editor sign in</h1>
      <LoginForm />
    </main>
  );
}
