import { useState } from "react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import CreateEventModal from "@/components/CreateEventModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Dashboard() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  
  const mockEvents = [
    {
      id: '1',
      title: 'Team Meeting',
      startTime: '2025-11-05T10:00:00',
      endTime: '2025-11-05T11:00:00',
      status: 'BUSY' as const,
    },
    {
      id: '2',
      title: 'Workshop Session',
      startTime: '2025-11-06T14:00:00',
      endTime: '2025-11-06T16:00:00',
      status: 'SWAPPABLE' as const,
    },
    {
      id: '3',
      title: 'Client Call',
      startTime: '2025-11-07T09:00:00',
      endTime: '2025-11-07T10:00:00',
      status: 'SWAP_PENDING' as const,
    },
  ];

  const handleCreateEvent = (data: { title: string; startTime: string; endTime: string }) => {
    console.log('Create event:', data);
  };

  const handleMakeSwappable = (id: string) => {
    console.log('Make swappable:', id);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold">My Calendar</h1>
          <Button onClick={() => setCreateModalOpen(true)} data-testid="button-new-event">
            <Plus className="w-4 h-4 mr-2" />
            New Event
          </Button>
        </div>

        {mockEvents.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No events yet</p>
            <Button onClick={() => setCreateModalOpen(true)} data-testid="button-create-first-event">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Event
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockEvents.map((event) => (
              <EventCard
                key={event.id}
                {...event}
                actionLabel={event.status === 'BUSY' ? 'Make Swappable' : undefined}
                onAction={event.status === 'BUSY' ? () => handleMakeSwappable(event.id) : undefined}
              />
            ))}
          </div>
        )}
      </main>

      <CreateEventModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSubmit={handleCreateEvent}
      />
    </div>
  );
}
