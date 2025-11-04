# SlotSwapper

**SlotSwapper** is a peer-to-peer time-slot scheduling application where users can swap calendar events with each other. Built as a technical challenge for the ServiceHive Full Stack Intern position.

## Overview

SlotSwapper allows users to:
- Create and manage personal calendar events
- Mark busy events as "swappable"
- Browse swappable slots from other users in a marketplace
- Request to swap their slot with another user's slot
- Accept or reject incoming swap requests
- Automatically exchange event ownership when swaps are accepted

## Technology Stack

### Frontend
- **React** with TypeScript
- **Tailwind CSS** + **shadcn/ui** for styling
- **Wouter** for routing
- **TanStack Query** for data fetching and caching
- **date-fns** for date formatting

### Backend
- **Node.js** with **Express**
- **PostgreSQL** database (via Drizzle ORM)
- **JWT** for authentication
- **bcrypt** for password hashing

## Setup Instructions

### Prerequisites
- Node.js 20+
- PostgreSQL database (or use Replit's built-in database)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd slotswapper
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory with the following:

```env
DATABASE_URL=postgresql://user:password@host:port/database
SESSION_SECRET=your-secret-key-change-this
```

### 4. Database Setup
Push the database schema:
```bash
npm run db:push
```

### 5. Start the Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/api/auth/signup` | Create new user account | `{ name, email, password }` |
| POST | `/api/auth/login` | Login and receive JWT token | `{ email, password }` |

### Events (Protected - Requires JWT)

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/events` | Get all events for logged-in user | - |
| POST | `/api/events` | Create a new event | `{ title, startTime, endTime }` |
| PATCH | `/api/events/:id/status` | Update event status | `{ status: "BUSY" \| "SWAPPABLE" \| "SWAP_PENDING" }` |

### Swappable Slots (Protected - Requires JWT)

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/swappable-slots` | Get all swappable slots from other users | - |

### Swap Requests (Protected - Requires JWT)

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| POST | `/api/swap-request` | Create a swap request | `{ mySlotId, theirSlotId }` |
| GET | `/api/swap-requests/incoming` | Get incoming swap requests | - |
| GET | `/api/swap-requests/outgoing` | Get outgoing swap requests | - |
| POST | `/api/swap-response/:requestId` | Accept or reject a swap request | `{ accepted: boolean }` |

### Authentication Header
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Swap Logic Flow

### Creating a Swap Request
1. User finds a swappable slot they want in the marketplace
2. User selects one of their own swappable slots to offer
3. Both slots' status changes to `SWAP_PENDING`
4. A swap request is created with status `PENDING`

### Accepting a Swap Request
1. Recipient accepts the swap request
2. The ownership (userId) of both events is exchanged
3. Both events' status changes back to `BUSY`
4. The swap request status changes to `ACCEPTED`

### Rejecting a Swap Request
1. Recipient rejects the swap request
2. Both events' status changes back to `SWAPPABLE`
3. The swap request status changes to `REJECTED`

## Database Schema

### Users
```typescript
{
  id: varchar (UUID),
  name: text,
  email: text (unique),
  password: text (hashed)
}
```

### Events
```typescript
{
  id: varchar (UUID),
  userId: varchar (foreign key),
  title: text,
  startTime: timestamp,
  endTime: timestamp,
  status: enum ("BUSY", "SWAPPABLE", "SWAP_PENDING")
}
```

### Swap Requests
```typescript
{
  id: varchar (UUID),
  requesterId: varchar (foreign key),
  recipientId: varchar (foreign key),
  requesterSlotId: varchar (foreign key),
  recipientSlotId: varchar (foreign key),
  status: enum ("PENDING", "ACCEPTED", "REJECTED"),
  createdAt: timestamp
}
```

## Design Decisions

### Authentication
- Used JWT tokens for stateless authentication
- Tokens stored in localStorage on the client
- 7-day token expiration for convenience

### Database
- PostgreSQL chosen for reliability and relationship handling
- Drizzle ORM for type-safe database queries
- UUID primary keys for better distributed systems support

### State Management
- TanStack Query for server state (automatic caching, refetching)
- React Context for authentication state
- Local component state for UI interactions

### User Experience
- Clean, minimal design focused on functionality
- Responsive layout works on mobile and desktop
- Real-time UI updates after mutations (no manual refresh needed)
- Toast notifications for user feedback

## Assumptions

1. **Event Ownership**: Once an event is created, it belongs to a user. Swapping changes the owner, not the event details (title, time).

2. **Swap Atomicity**: A swap request can only involve two users and two events. The transaction ensures both events swap ownership or neither does.

3. **Single Active Request**: An event in `SWAP_PENDING` status cannot be involved in another swap request until the current one is resolved.

4. **Time Validation**: The application doesn't prevent overlapping events or validate that end time is after start time - this would be added in production.

5. **Email Uniqueness**: Each email can only have one account.

## Challenges Faced

1. **Complex Swap Transaction Logic**: Ensuring atomicity when swapping event ownership while updating statuses required careful ordering of database operations.

2. **State Synchronization**: Managing the relationship between local UI state and server state, especially after swap operations affecting multiple users.

3. **Protected Routes**: Implementing client-side route protection while handling token expiration gracefully.

4. **Type Safety**: Maintaining type consistency between frontend and backend using shared schema definitions.

## Future Enhancements

- Real-time notifications using WebSockets
- Email notifications for swap requests
- Calendar grid view instead of list view
- Time conflict detection and validation
- Search and filter for swappable slots
- User profiles with swap history
- Undo rejected swaps within a time window

## Running Tests

```bash
npm test
```

## Deployment

The application can be deployed to any platform that supports Node.js and PostgreSQL:

- **Frontend + Backend**: Replit, Render, Railway, Heroku
- **Database**: Neon, Supabase, Railway PostgreSQL
- **Alternative**: Deploy frontend to Vercel/Netlify and backend to separate service

For Replit deployment, simply click the "Publish" button in the top right corner.

## License

MIT

## Contact

For questions or feedback, please reach out via email or GitHub issues.
