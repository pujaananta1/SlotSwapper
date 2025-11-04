import Navbar from "@/components/Navbar";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRightLeft, Clock, User } from "lucide-react";
import { format } from "date-fns";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

type SwapRequest = {
  id: string;
  requesterName?: string;
  recipientName?: string;
  requesterSlot: {
    title: string;
    startTime: string;
    endTime: string;
  };
  recipientSlot: {
    title: string;
    startTime: string;
    endTime: string;
  };
};

export default function Requests() {
  const { toast } = useToast();

  const { data: incomingRequests = [], isLoading: loadingIncoming } = useQuery<SwapRequest[]>({
    queryKey: ["/api/swap-requests/incoming"],
    queryFn: async () => {
      const res = await fetch("/api/swap-requests/incoming", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch incoming requests");
      return res.json();
    },
  });

  const { data: outgoingRequests = [], isLoading: loadingOutgoing } = useQuery<SwapRequest[]>({
    queryKey: ["/api/swap-requests/outgoing"],
    queryFn: async () => {
      const res = await fetch("/api/swap-requests/outgoing", {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch outgoing requests");
      return res.json();
    },
  });

  const respondMutation = useMutation({
    mutationFn: async ({ requestId, accepted }: { requestId: string; accepted: boolean }) => {
      const res = await fetch(`/api/swap-response/${requestId}`, {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accepted }),
      });
      if (!res.ok) throw new Error("Failed to respond to swap request");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/swap-requests/incoming"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: variables.accepted ? "Swap Accepted" : "Swap Rejected",
        description: variables.accepted
          ? "The swap has been completed"
          : "The swap request has been rejected",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to respond to swap request",
        variant: "destructive",
      });
    },
  });

  const handleAccept = (id: string) => {
    respondMutation.mutate({ requestId: id, accepted: true });
  };

  const handleReject = (id: string) => {
    respondMutation.mutate({ requestId: id, accepted: false });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return format(date, "MMM d, h:mm a");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 md:px-8 py-8">
        <h1 className="text-2xl font-semibold mb-8">Swap Requests</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-medium mb-4">Incoming Requests</h2>
            {loadingIncoming ? (
              <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
            ) : incomingRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No incoming requests
              </p>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((request) => (
                  <Card key={request.id} data-testid={`card-incoming-${request.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="w-4 h-4" />
                        <span>{request.requesterName}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pb-4">
                      <div className="bg-muted/50 rounded-md p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                          Their Slot
                        </div>
                        <div className="font-medium">{request.requesterSlot.title}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {formatTime(request.requesterSlot.startTime)} -{" "}
                          {format(new Date(request.requesterSlot.endTime), "h:mm a")}
                        </div>
                      </div>
                      <div className="flex justify-center">
                        <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="bg-muted/50 rounded-md p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                          Your Slot
                        </div>
                        <div className="font-medium">{request.recipientSlot.title}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {formatTime(request.recipientSlot.startTime)} -{" "}
                          {format(new Date(request.recipientSlot.endTime), "h:mm a")}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex gap-2 pt-0">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleReject(request.id)}
                        data-testid={`button-reject-${request.id}`}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleAccept(request.id)}
                        data-testid={`button-accept-${request.id}`}
                      >
                        Accept
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-lg font-medium mb-4">Outgoing Requests</h2>
            {loadingOutgoing ? (
              <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
            ) : outgoingRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No outgoing requests
              </p>
            ) : (
              <div className="space-y-4">
                {outgoingRequests.map((request) => (
                  <Card key={request.id} data-testid={`card-outgoing-${request.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="w-4 h-4" />
                          <span>{request.recipientName}</span>
                        </div>
                        <span className="text-xs uppercase tracking-wide text-muted-foreground">
                          Pending...
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="bg-muted/50 rounded-md p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                          Your Offer
                        </div>
                        <div className="font-medium">{request.requesterSlot.title}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {formatTime(request.requesterSlot.startTime)} -{" "}
                          {format(new Date(request.requesterSlot.endTime), "h:mm a")}
                        </div>
                      </div>
                      <div className="flex justify-center">
                        <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="bg-muted/50 rounded-md p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
                          Requested Slot
                        </div>
                        <div className="font-medium">{request.recipientSlot.title}</div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {formatTime(request.recipientSlot.startTime)} -{" "}
                          {format(new Date(request.recipientSlot.endTime), "h:mm a")}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
