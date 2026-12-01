import { Link } from "react-router-dom";
import { Seo } from "@/components/site/Seo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <Seo title="Page not found" />
      <div className="max-w-md text-center">
        <h1 className="display-1 text-7xl text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-none border border-foreground bg-foreground px-6 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:border-earth hover:bg-earth">Go home</Link>
        </div>
      </div>
    </main>
  );
}
