"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: "#0A0A0F" }}>
      <div className="flex flex-col items-center gap-6 text-center max-w-md px-6">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)" }}
        >
          <AlertTriangle className="w-7 h-7" style={{ color: "#F43F5E" }} />
        </div>
        <div>
          <h2 className="text-xl font-bold mb-2" style={{ color: "#F0EFF8" }}>
            Something went wrong
          </h2>
          <p className="text-sm" style={{ color: "#9896B0" }}>
            {error.message || "An unexpected error occurred. Please try again."}
          </p>
        </div>
        <Button
          onClick={reset}
          style={{
            background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
