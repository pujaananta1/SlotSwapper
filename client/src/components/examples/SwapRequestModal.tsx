import { useState } from 'react';
import SwapRequestModal from '../SwapRequestModal';
import { Button } from '@/components/ui/button';

export default function SwapRequestModalExample() {
  const [open, setOpen] = useState(false);

  const mockUserSlots = [
    {
      id: '1',
      title: 'Team Meeting',
      startTime: '2025-11-05T10:00:00',
      endTime: '2025-11-05T11:00:00',
    },
    {
      id: '2',
      title: 'Workshop',
      startTime: '2025-11-06T14:00:00',
      endTime: '2025-11-06T16:00:00',
    },
  ];

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Swap Modal</Button>
      <SwapRequestModal
        open={open}
        onOpenChange={setOpen}
        targetSlot={{
          id: '3',
          title: 'Focus Block',
          startTime: '2025-11-07T09:00:00',
          endTime: '2025-11-07T10:00:00',
          ownerName: 'Jane Smith',
        }}
        userSlots={mockUserSlots}
        onSubmit={(mySlotId, theirSlotId) =>
          console.log('Swap requested:', { mySlotId, theirSlotId })
        }
      />
    </div>
  );
}
