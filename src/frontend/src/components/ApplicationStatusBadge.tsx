import { Badge } from "@/components/ui/badge";
import type { Status__1 } from "../backend.d";
import { APPLICATION_STATUS_LABELS } from "../utils/enums";

interface ApplicationStatusBadgeProps {
  status: Status__1;
}

export function ApplicationStatusBadge({
  status,
}: ApplicationStatusBadgeProps) {
  const getStatusColor = (status: Status__1) => {
    switch (status) {
      case "pending":
        return "bg-warning/20 text-warning-foreground border-warning/40";
      case "reviewed":
        return "bg-info/20 text-info-foreground border-info/40";
      case "accepted":
        return "bg-success/20 text-success-foreground border-success/40";
      case "rejected":
        return "bg-destructive/20 text-destructive-foreground border-destructive/40";
    }
  };

  return (
    <Badge
      variant="outline"
      className={`${getStatusColor(status)} relative overflow-hidden`}
    >
      <span className="relative z-10">{APPLICATION_STATUS_LABELS[status]}</span>
      {/* Diagonal stripe signature detail */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 8px,
            currentColor 8px,
            currentColor 10px
          )`,
        }}
      />
    </Badge>
  );
}
