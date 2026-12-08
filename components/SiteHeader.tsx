import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/flashcards", label: "Flashcards" },
  { href: "/practice", label: "Practice" },
  { href: "/review", label: "Friday Review" },
  { href: "/checkpoints", label: "Checkpoints" },
  { href: "/import", label: "Import / Export" },
] as const;

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tracking-tight text-slate-900">NAPLEX Prep Hub</span>
          <span className="hidden text-xs text-slate-500 sm:inline">Class of 2029</span>
        </Link>
        <div className="flex max-w-full items-center gap-1">
          <nav className="-mx-1 flex max-w-full gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
