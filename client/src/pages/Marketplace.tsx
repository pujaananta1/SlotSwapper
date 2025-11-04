import { useState } from "react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import SwapRequestModal from "@/components/SwapRequestModal";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

type SwappableSlot = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: "SWAPPABLE";
  ownerName: string;
  userId: string;
};

type UserSlot = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
};

export default function Marketplace() {
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SwappableSlot | null>(null);
  const { toast } = useToast();

  const { data: availableSlots = [], isLoading } = useQuery<SwappableSlot[]>({
    queryKey: ["/api/swappable-slots"],
    queryFn: async () => {
      const res = await fetch("/api/swappable-slots", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch slots");
      return res.json();
    },
  });

  const { data: userEvents = [] } = useQuery<UserSlot[]>({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch events");
      return res.json();
    },
  });

  const userSwappableSlots = userEvents.filter((event: any) => event.status === "SWAPPABLE");

  const swapRequestMutation = useMutation({
    mutationFn: async ({ mySlotId, theirSlotId }: { mySlotId: string; theirSlotId: string }) => {
      const res = await fetch("/api/swap-request", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mySlotId, theirSlotId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create swap request");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/swappable-slots"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Request Sent",
        description: "Your swap request has been sent",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleRequestSwap = (slot: SwappableSlot) => {
    setSelectedSlot(slot);
    setSwapModalOpen(true);
  };

  const handleSwapSubmit = (mySlotId: string, theirSlotId: string) => {
    swapRequestMutation.mutate({ mySlotId, theirSlotId });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold mb-2">Available Slots</h1>
          <p className="text-sm text-muted-foreground">
            Browse swappable time slots from other users
          </p>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground py-16">Loading slots...</p>
        ) : availableSlots.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No swappable slots available at the moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableSlots.map((slot) => (
              <EventCard
                key={slot.id}
                {...slot}
                actionLabel="Request Swap"
                onAction={() => handleRequestSwap(slot)}
              />
            ))}
          </div>
        )}
      </main>

      <SwapRequestModal
        open={swapModalOpen}
        onOpenChange={setSwapModalOpen}
        targetSlot={selectedSlot}
        userSlots={userSwappableSlots}
        onSubmit={handleSwapSubmit}
      />
    </div>
  );
}
