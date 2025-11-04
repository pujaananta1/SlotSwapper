# SlotSwapper - Replit Project

## Overview
SlotSwapper is a peer-to-peer time-slot scheduling application built for the ServiceHive Full Stack Intern technical challenge. Users can create calendar events, mark them as swappable, and exchange time slots with other users.

## Architecture

### Tech Stack
- **Frontend**: React + TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL (via Drizzle ORM)
- **Authentication**: JWT tokens with bcrypt password hashing

### Project Structure
```
/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Login, Dashboard, etc.)
│   │   ├── lib/            # Auth context, query client
│   │   └── App.tsx         # Main app with routing
├── server/                 # Express backend
│   ├── routes.ts           # API endpoints
│   ├── storage.ts          # Database operations
│   └── index.ts            # Server entry point
├── shared/
│   └── schema.ts           # Database schema (shared types)
└── README.md               # Full project documentation
```

## Key Features Implemented

### 1. Authentication (JWT)
- Sign up with name, email, password
- Login returns JWT token (7-day expiration)
- All protected routes require Bearer token in Authorization header
- Frontend stores token in localStorage

### 2. Event Management
- Create events with title, start time, end time
- Events default to "BUSY" status
- Users can mark events as "SWAPPABLE"
- Events in active swap requests marked "SWAP_PENDING"

### 3. Marketplace
- Browse all swappable slots from other users
- See event details and owner name
- Request swaps by selecting your own swappable slot

### 4. Swap Request System
- **Create Request**: Both events → SWAP_PENDING status
- **Accept**: Events swap ownership, both → BUSY status
- **Reject**: Both events → SWAPPABLE status
- Incoming requests show in Requests page with Accept/Reject buttons
- Outgoing requests show in "Pending..." state

## Database Schema

**Users**: id, name, email, password (hashed)  
**Events**: id, userId, title, startTime, endTime, status (BUSY/SWAPPABLE/SWAP_PENDING)  
**SwapRequests**: id, requesterId, recipientId, requesterSlotId, recipientSlotId, status (PENDING/ACCEPTED/REJECTED), createdAt

## API Endpoints

### Auth
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Get JWT token

### Events (Protected)
- `GET /api/events` - Get user's events
- `POST /api/events` - Create event
- `PATCH /api/events/:id/status` - Update event status

### Swaps (Protected)
- `GET /api/swappable-slots` - Get swappable slots from others
- `POST /api/swap-request` - Create swap request
- `GET /api/swap-requests/incoming` - Get incoming requests
- `GET /api/swap-requests/outgoing` - Get outgoing requests
- `POST /api/swap-response/:requestId` - Accept/reject request

## Development Notes

### Running Locally
The workflow "Start application" runs `npm run dev` which:
1. Starts Express server on port 5000
2. Serves Vite dev server for frontend
3. Both are accessible at http://localhost:5000

### Database Migrations
Schema changes use Drizzle:
```bash
npm run db:push  # Push schema changes to database
```

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned on Replit)
- `SESSION_SECRET` - JWT signing secret (auto-generated on Replit)

## Design Philosophy
- **Clean & Simple**: Minimal UI focused on core functionality
- **Responsive**: Works on mobile and desktop
- **Real-time Updates**: TanStack Query invalidates cache after mutations
- **Type Safety**: Shared types between frontend and backend

## Known Limitations
1. No time conflict validation (events can overlap)
2. No email verification
3. No password reset functionality
4. No real-time WebSocket notifications
5. Simple list view (no calendar grid)

These are intentional omissions to focus on core swap logic as required by the challenge.

## Testing the App
1. Sign up as two different users (use different email addresses)
2. Create events for both users
3. Mark some events as "Swappable"
4. Browse marketplace as one user
5. Request a swap
6. Switch to the other user and accept/reject

## Recent Changes
- Implemented full authentication flow
- Connected all pages to real API
- Added complete swap transaction logic
- Created responsive UI with shadcn components
