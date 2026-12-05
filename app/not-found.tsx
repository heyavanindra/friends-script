import Link from "next/link";
import { Coffee } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main-content" className="not-found page-width">
      <Coffee size={36} strokeWidth={1.45} aria-hidden="true" />
      <h1>Script unavailable</h1>
      <p>Try finding the episode in the archive.</p>
      <Link className="button" href="/#menu">Browse scripts</Link>
    </main>
  );
}
