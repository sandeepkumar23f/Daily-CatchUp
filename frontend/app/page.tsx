import Link from "next/link";

export default function Home() {
  return (
    <main className="landing">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Daily CatchUp home">
          Daily CatchUp
        </Link>
        <div className="header-actions">
          <Link className="header-login" href="/login">Log in</Link>
          <Link className="button" href="/signup">Create account</Link>
        </div>
      </header>

      <section className="hero">
        <p className="eyebrow">Live news summaries</p>
        <h1>Catch up on the news that matters to you.</h1>
        <p className="hero-description">
          Search a topic and receive a concise summary with key points and original sources.
        </p>
        <div className="hero-actions">
          <Link className="button" href="/dashboard">Open dashboard</Link>
          <Link className="button button-secondary" href="/signup">Create account</Link>
        </div>
      </section>

      <footer className="site-footer">
        <span>Daily CatchUp</span>
        <span>Summaries can miss context. Check the sources.</span>
      </footer>
    </main>
  );
}
