import { useState } from "react";
import Navbar from "@/components/Navbar";
import EventCard from "@/components/EventCard";
import CreateEventModal from "@/components/CreateEventModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

type Event = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: "BUSY" | "SWAPPABLE" | "SWAP_PENDING";
};

export default function Dashboard() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: events = [], isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
    queryFn: async () => {
      const res = await fetch("/api/events", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch events");
      return res.json();
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async (data: { title: string; startTime: string; endTime: string }) => {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create event");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event Created",
        description: "Your event has been added to your calendar",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create event",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/events/${id}/status`, {
        method: "PATCH",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update event");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event Updated",
        description: "Event status has been changed",
      });
    },
  });

  const handleCreateEvent = (data: { title: string; startTime: string; endTime: string }) => {
    createEventMutation.mutate(data);
  };

  const handleMakeSwappable = (id: string) => {
    updateStatusMutation.mutate({ id, status: "SWAPPABLE" });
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

        {isLoading ? (
          <p className="text-center text-muted-foreground py-16">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No events yet</p>
            <Button onClick={() => setCreateModalOpen(true)} data-testid="button-create-first-event">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Event
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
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
