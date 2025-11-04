# SlotSwapper Design Guidelines

## Design Approach

**Selected Approach:** Design System - Minimal Productivity Focus
**Inspiration:** Linear, Notion, Asana
**Rationale:** SlotSwapper is a utility-focused scheduling application where clarity, efficiency, and information density are paramount. Users need to quickly scan events, understand swap states, and take decisive actions.

## Core Design Principles

1. **Functional Clarity:** Every element serves a clear purpose
2. **Information Hierarchy:** Critical data (time, title, status) immediately visible
3. **Action-Oriented:** Clear CTAs for primary workflows (create, swap, accept/reject)
4. **Status Communication:** Visual differentiation between event states (BUSY, SWAPPABLE, SWAP_PENDING)

## Typography

**Font Families:**
- Primary: Inter (via Google Fonts CDN)
- Monospace (for times/dates): 'Roboto Mono'

**Hierarchy:**
- Page Headings: text-2xl font-semibold
- Section Headings: text-lg font-medium
- Event Titles: text-base font-medium
- Body Text: text-sm
- Meta/Labels: text-xs font-medium uppercase tracking-wide
- Time/Date Stamps: text-sm font-mono

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 8, 12, 16
- Component padding: p-4 to p-8
- Section margins: mb-8, mb-12
- Item spacing: gap-4, space-y-4
- Container padding: px-4 md:px-8

**Grid Structure:**
- Single column on mobile (base)
- Max-width containers: max-w-6xl mx-auto
- Dashboard: Single column list of events
- Marketplace: Single column list with event cards
- Requests: Two-column split on desktop (Incoming | Outgoing), stack on mobile

## Component Library

### Authentication Pages
- Centered card layout (max-w-md mx-auto)
- Clean form inputs with labels above
- Single primary button (full width)
- Link to alternate action (Sign Up ↔ Login)
- No hero images, pure functional forms

### Navigation
- Top horizontal navbar
- Left: SlotSwapper logo/wordmark
- Right: Navigation links (Dashboard, Marketplace, Requests) + User menu
- Mobile: Hamburger menu pattern
- Sticky on scroll

### Event Cards
**Display Structure:**
- Border-based cards (not shadow-heavy)
- Title (font-medium)
- Time range (font-mono, text-sm)
- Status badge (pill-shaped, uppercase text-xs)
- Owner name (for marketplace items)
- Action buttons (contextual: "Make Swappable", "Request Swap", etc.)

**Status Indicators:**
- Use badge/pill components
- BUSY: Neutral treatment
- SWAPPABLE: Emphasized treatment
- SWAP_PENDING: Warning/cautionary treatment

### Calendar/Dashboard View
- Page header with "My Calendar" + "New Event" button
- List of event cards (not calendar grid - keep it simple)
- Each card shows title, time, status, and action button
- Empty state: Simple centered message with CTA

### Marketplace View
- Page header with "Available Slots"
- Filter/sort controls (optional, only if time permits)
- List of swappable event cards from other users
- "Request Swap" button triggers modal
- Modal displays user's own swappable slots to select from

### Swap Request Modal
- Clean overlay modal (max-w-lg)
- Header: "Select Your Slot to Offer"
- List of user's SWAPPABLE events (radio selection)
- Footer: Cancel + Confirm buttons

### Requests View
- Two-column layout (desktop): Incoming | Outgoing
- Single column stack (mobile)
- **Incoming:** Event cards with Accept/Reject buttons
- **Outgoing:** Event cards with "Pending..." status indicator
- Empty states for each column

### Forms (Create/Edit Event)
- Simple modal or inline form
- Fields: Title (text input), Start Time (datetime-local), End Time (datetime-local)
- Clean label-above-input pattern
- Validation messages inline below inputs
- Submit + Cancel actions

### Buttons
- Primary: Solid background, medium font-weight
- Secondary: Border-based, transparent background
- Destructive (Reject): Warning treatment
- Small size for card actions, medium for forms
- Icons from Heroicons (outline style)

### Icons
**Library:** Heroicons (via CDN)
**Usage:**
- Navigation: outline icons
- Event cards: clock, calendar, arrows-right-left (swap)
- Actions: check, x-mark, plus
- Size: w-5 h-5 standard, w-4 h-4 for inline

## Animations

**Minimal Approach - Use Sparingly:**
- Modal enter/exit: Simple fade + scale (duration-200)
- Toast notifications: Slide in from top-right
- Button states: Standard hover/active states (no custom animations)
- NO scroll-triggered animations
- NO complex transitions between pages

## Accessibility

- Consistent focus indicators (ring-2 ring-offset-2)
- ARIA labels for icon-only buttons
- Form validation with clear error messages
- Keyboard navigation support
- Semantic HTML (button, nav, main, form elements)

## Responsive Behavior

**Breakpoints:**
- Mobile: base (< 768px)
- Desktop: md: (≥ 768px)

**Mobile Adaptations:**
- Stack two-column layouts
- Full-width buttons
- Hamburger navigation
- Reduced padding (p-4 instead of p-8)
- Event cards: Simplified layout, stack information vertically

## Page-Specific Guidelines

**Sign Up / Login Pages:**
- Centered card (max-w-md)
- Logo at top
- Form fields with clear labels
- Primary CTA button
- Link to alternate action at bottom
- No background images or hero sections

**Dashboard:**
- Header with page title + "New Event" button aligned right
- List of event cards with clear status differentiation
- Empty state if no events

**Marketplace:**
- Header with "Available Slots" title
- List of cards from other users
- "Request Swap" triggers modal selection flow
- Empty state if no swappable slots available

**Requests:**
- Split view (Incoming/Outgoing)
- Clear action buttons for incoming (Accept/Reject)
- Status display for outgoing (Pending)
- Empty states for both columns

## Images

**Approach:** No images required
This is a utility application focused on scheduling data. All visual communication happens through typography, layout, and status indicators. No hero images, no decorative illustrations.