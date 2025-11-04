import { useState } from "react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import SwapRequestModal from "@/components/SwapRequestModal";

export default function Marketplace() {
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);

  const mockAvailableSlots = [
    {
      id: '1',
      title: 'Focus Block',
      startTime: '2025-11-08T14:00:00',
      endTime: '2025-11-08T15:00:00',
      status: 'SWAPPABLE' as const,
      ownerName: 'Alice Johnson',
    },
    {
      id: '2',
      title: 'Code Review',
      startTime: '2025-11-09T11:00:00',
      endTime: '2025-11-09T12:00:00',
      status: 'SWAPPABLE' as const,
      ownerName: 'Bob Smith',
    },
    {
      id: '3',
      title: 'Design Sprint',
      startTime: '2025-11-10T10:00:00',
      endTime: '2025-11-10T12:00:00',
      status: 'SWAPPABLE' as const,
      ownerName: 'Carol White',
    },
  ];

  const mockUserSlots = [
    {
      id: 'u1',
      title: 'Team Meeting',
      startTime: '2025-11-05T10:00:00',
      endTime: '2025-11-05T11:00:00',
    },
    {
      id: 'u2',
      title: 'Workshop',
      startTime: '2025-11-06T14:00:00',
      endTime: '2025-11-06T16:00:00',
    },
  ];

  const handleRequestSwap = (slot: any) => {
    setSelectedSlot(slot);
    setSwapModalOpen(true);
  };

  const handleSwapSubmit = (mySlotId: string, theirSlotId: string) => {
    console.log('Swap request:', { mySlotId, theirSlotId });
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

        {mockAvailableSlots.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No swappable slots available at the moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockAvailableSlots.map((slot) => (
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
        userSlots={mockUserSlots}
        onSubmit={handleSwapSubmit}
      />
    </div>
  );
}
