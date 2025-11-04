import { Badge } from "@/components/ui/badge";

type EventStatus = "BUSY" | "SWAPPABLE" | "SWAP_PENDING";

interface StatusBadgeProps {
  status: EventStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const variants = {
    BUSY: "secondary",
    SWAPPABLE: "default",
    SWAP_PENDING: "outline",
  } as const;

  return (
    <Badge variant={variants[status]} data-testid={`badge-status-${status.toLowerCase()}`}>
      {status.replace('_', ' ')}
    </Badge>
  );
}
