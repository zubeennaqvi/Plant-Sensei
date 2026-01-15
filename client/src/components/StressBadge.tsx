import { cn } from "@/lib/utils";

interface StressBadgeProps {
  level: string;
  className?: string;
}

export function StressBadge({ level, className }: StressBadgeProps) {
  const getStyles = (level: string) => {
    const lower = level.toLowerCase();
    if (lower.includes("healthy")) {
      return "bg-green-100 text-green-700 border-green-200";
    }
    if (lower.includes("mild")) {
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    }
    if (lower.includes("high") || lower.includes("severe")) {
      return "bg-red-100 text-red-700 border-red-200";
    }
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border shadow-sm",
        getStyles(level),
        className
      )}
    >
      {level}
    </span>
  );
}
