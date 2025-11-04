import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

interface SwappableSlot {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
}

interface SwapRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetSlot: {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    ownerName: string;
  } | null;
  userSlots: SwappableSlot[];
  onSubmit: (mySlotId: string, theirSlotId: string) => void;
}

export default function SwapRequestModal({
  open,
  onOpenChange,
  targetSlot,
  userSlots,
  onSubmit,
}: SwapRequestModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSlotId && targetSlot) {
      onSubmit(selectedSlotId, targetSlot.id);
      setSelectedSlotId("");
      onOpenChange(false);
    }
  };

  if (!targetSlot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="modal-swap-request">
        <DialogHeader>
          <DialogTitle>Request Swap</DialogTitle>
          <DialogDescription>
            Select one of your swappable slots to offer in exchange for "{targetSlot.title}"
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="py-4">
            {userSlots.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                You don't have any swappable slots. Mark a slot as swappable first.
              </p>
            ) : (
              <RadioGroup value={selectedSlotId} onValueChange={setSelectedSlotId}>
                <div className="space-y-3">
                  {userSlots.map((slot) => (
                    <div key={slot.id} className="flex items-start space-x-3 border rounded-md p-3 hover-elevate">
                      <RadioGroupItem value={slot.id} id={slot.id} data-testid={`radio-slot-${slot.id}`} />
                      <Label htmlFor={slot.id} className="flex-1 cursor-pointer">
                        <div className="font-medium">{slot.title}</div>
                        <div className="text-xs text-muted-foreground font-mono mt-1">
                          {format(new Date(slot.startTime), "MMM d, h:mm a")} -{" "}
                          {format(new Date(slot.endTime), "h:mm a")}
                        </div>
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-swap"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!selectedSlotId}
              data-testid="button-confirm-swap"
            >
              Send Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
