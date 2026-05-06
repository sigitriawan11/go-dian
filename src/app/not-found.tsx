import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: "#0A0A0F" }}>
      <div className="flex flex-col items-center gap-6 text-center max-w-md px-6">
        <div>
          <p
            className="text-8xl font-bold"
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            404
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-2" style={{ color: "#F0EFF8" }}>
            Page not found
          </h2>
          <p className="text-sm" style={{ color: "#9896B0" }}>
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 hover:opacity-90"
          style={{
            background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
            color: "white",
          }}
        >
          <Home className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
