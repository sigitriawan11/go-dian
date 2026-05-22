import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return "Rp 0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace("IDR", "Rp");
}

export function truncateId(id: string, length = 8): string {
  return `#${id.slice(0, length)}`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getBalanceColor(balance: number): string {
  if (balance >= 50000) return "text-semantic-green";
  if (balance >= 10000) return "text-semantic-amber";
  return "text-semantic-red";
}

export function normalizeProofUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  const sanitized = url.trim().replace(/\\/g, "/");
  if (!sanitized) return null;

  // Keep fully qualified URLs untouched.
  if (sanitized.startsWith("http://") || sanitized.startsWith("https://")) {
    return sanitized;
  }

  // Ensure stored paths like "uploads/file.jpg" become "/uploads/file.jpg".
  return sanitized.startsWith("/") ? sanitized : `/${sanitized}`;
}
