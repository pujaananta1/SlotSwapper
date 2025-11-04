import { useState } from 'react';
import CreateEventModal from '../CreateEventModal';
import { Button } from '@/components/ui/button';

export default function CreateEventModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      <CreateEventModal
        open={open}
        onOpenChange={setOpen}
        onSubmit={(data) => console.log('Event created:', data)}
      />
    </div>
  );
}
