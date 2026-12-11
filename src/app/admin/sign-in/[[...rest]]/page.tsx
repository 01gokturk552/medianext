import { SignIn } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AdminSignInPage() {
  const clerkConfigured = Boolean(
    process.env.CLERK_SECRET_KEY &&
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );

  if (!clerkConfigured) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <h1>Admin girişi yapılandırılmadı.</h1>
          <p>Clerk anahtarlarını Vercel ortam değişkenlerine ekleyin.</p>
          <Link className="button button-dark" href="/">Ana sayfaya dön <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-signin-page">
      <Link className="wordmark" href="/" aria-label="ELİS ÇALIŞTAY ana sayfa">
        <Image className="brand-logo" src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY Zirvesi" width={768} height={768} />
      </Link>
      <SignIn path="/admin/sign-in" routing="path" />
    </main>
  );
}
