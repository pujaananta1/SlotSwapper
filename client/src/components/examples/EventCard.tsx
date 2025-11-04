import EventCard from '../EventCard';

export default function EventCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 max-w-4xl">
      <EventCard
        id="1"
        title="Team Meeting"
        startTime="2025-11-05T10:00:00"
        endTime="2025-11-05T11:00:00"
        status="BUSY"
        actionLabel="Make Swappable"
        onAction={() => console.log('Make swappable clicked')}
      />
      <EventCard
        id="2"
        title="Focus Block"
        startTime="2025-11-06T14:00:00"
        endTime="2025-11-06T15:00:00"
        status="SWAPPABLE"
        ownerName="John Doe"
        actionLabel="Request Swap"
        onAction={() => console.log('Request swap clicked')}
      />
      <EventCard
        id="3"
        title="Client Call"
        startTime="2025-11-07T09:00:00"
        endTime="2025-11-07T10:00:00"
        status="SWAP_PENDING"
      />
    </div>
  );
}
