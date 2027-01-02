import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing">
      <section className="landing-content">
        <h1>G R O V E</h1>
        <p>A PRIVATE DIGITAL WORLD</p>

        <nav>
          <Link href="/login">Log In</Link>
          <Link href="/signup">Create Account</Link>
        </nav>
      </section>
    </main>
  );
}
