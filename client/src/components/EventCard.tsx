import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, User } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { format } from "date-fns";

type EventStatus = "BUSY" | "SWAPPABLE" | "SWAP_PENDING";

interface EventCardProps {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: EventStatus;
  ownerName?: string;
  onAction?: () => void;
  actionLabel?: string;
  actionVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
}

export default function EventCard({
  id,
  title,
  startTime,
  endTime,
  status,
  ownerName,
  onAction,
  actionLabel,
  actionVariant = "default",
}: EventCardProps) {
  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return format(date, "MMM d, h:mm a");
  };

  return (
    <Card data-testid={`card-event-${id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-medium truncate" data-testid={`text-event-title-${id}`}>
            {title}
          </h3>
        </div>
        <StatusBadge status={status} />
      </CardHeader>
      <CardContent className="space-y-2 pb-4">
        <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span data-testid={`text-event-time-${id}`}>
            {formatTime(startTime)} - {format(new Date(endTime), "h:mm a")}
          </span>
        </div>
        {ownerName && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            <span data-testid={`text-event-owner-${id}`}>{ownerName}</span>
          </div>
        )}
      </CardContent>
      {actionLabel && onAction && (
        <CardFooter className="pt-0">
          <Button
            variant={actionVariant}
            size="sm"
            onClick={onAction}
            className="w-full"
            data-testid={`button-${actionLabel.toLowerCase().replace(/\s+/g, '-')}-${id}`}
          >
            {actionLabel}
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
