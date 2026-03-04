import type { Time } from "../backend.d";

export function formatDate(timestamp: Time): string {
  const date = new Date(Number(timestamp) / 1_000_000); // Convert nanoseconds to ms
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(timestamp: Time): string {
  const date = new Date(Number(timestamp) / 1_000_000);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatSalary(min: bigint, max: bigint): string {
  const minK = Number(min) / 1000;
  const maxK = Number(max) / 1000;
  return `$${minK}K - $${maxK}K`;
}

export function isDeadlinePassed(deadline: Time): boolean {
  const now = Date.now() * 1_000_000; // Convert to nanoseconds
  return Number(deadline) < now;
}

export function getTimeFromNow(timestamp: Time): string {
  const date = new Date(Number(timestamp) / 1_000_000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}
