# Design Decisions

This document outlines the technical choices and architecture implemented for the Appointment Booking Application.

## Tech Stack Overview

- **Frontend**: Next.js (App Router), React, Tailwind CSS, Zustand, Axios
- **Backend**: Node.js, Express.js, Drizzle ORM
- **Database**: PostgreSQL
- **Authentication**: JSON Web Tokens (JWT)

## Key Technical Decisions

### 1. Database & ORM (Drizzle)
I chose **PostgreSQL** for its robust ACID compliance, which is critical for booking systems. I paired this with **Drizzle ORM** because it provides a lightweight, type-safe query builder that performs closer to raw SQL than heavier ORMs like Prisma. This allowed for exact control over transaction locking.

### 2. Concurrency & Race Conditions (Double-Booking Prevention)
The most critical challenge in a booking app is preventing two users from claiming the same slot simultaneously. 
- **Solution**: I utilized Postgres row-level locking via Drizzle's `.for('update')` method. 
- When a user attempts to book or reschedule a slot, the system wraps the operation in a database transaction and places an OS-level lock on the specific slot row. If a second user attempts to book the same slot at the exact same millisecond, the database engine forces the second transaction to wait. Once the first transaction finishes, the second transaction reads the updated `isBooked` state and safely aborts, completely eliminating race conditions.

### 3. Authentication & RBAC (Role-Based Access Control)
- **JWT**: I implemented stateless JWT authentication. When a user registers as a `user` or `provider`, their role is cryptographically signed into the token payload (`{ id, email, role }`). 
- **Backend Security**: This prevents users from manipulating API requests to escalate privileges, as the backend decrypts the token to verify the `role` before allowing access to protected routes (like publishing slots).
- **Frontend State**: On the client, I used **Zustand** with the `persist` middleware to save the JWT to `localStorage`, ensuring sessions persist across page reloads.

### 4. Rescheduling Logic (Atomic Swaps)
Instead of forcing users to simply "Cancel" and then "Book" a new slot (which risks losing both slots to other users in a busy system), I built a dedicated Reschedule endpoint. 
- It executes an atomic database transaction that locks the new target slot, cancels the old booking, and secures the new slot all at once. If the new slot is unavailable, the transaction rolls back, and the user safely keeps their original booking.

### 5. Frontend UI & Pagination
- Used **Tailwind CSS** to build a clean, responsive, and accessible interface.
- Implemented offset-based pagination on both the frontend and backend for scalable data fetching on the "Available Slots", "My Bookings", and "My Posted Slots" pages.

## Development Approach & Tooling

To execute this project efficiently, I adopted a backend-first methodology:
1. **Core Infrastructure**: Established the Postgres database, Drizzle schemas, and JWT authentication flow first to ensure a solid, secure foundation.
2. **Robust APIs**: Built out the REST controllers focusing heavily on edge cases, specifically double-booking race conditions and Role-Based Access Control.
3. **Frontend Integration**: Rapidly prototyped the Next.js frontend to consume the APIs, utilizing Zustand for global state.

### AI Pair Programming (Antigravity)
Throughout this project, I utilized **Antigravity** (an advanced AI coding agent) as a pair programmer. My approach with the AI was collaborative:
- I architected the core flow, database schemas, and business logic requirements.
- I delegated boilerplate generation, basic React component scaffolding, and CSS styling to Antigravity.
- I leveraged Antigravity as a sounding board to discuss and implement advanced backend features, such as the Postgres row-level locking (`FOR UPDATE`) for concurrency control, and to quickly resolve accessibility (a11y) linting errors on the frontend.
