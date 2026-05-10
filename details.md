# Traveloop Project Details

## Overview

Traveloop is a full-stack travel planning application designed to help users plan, organize, and manage trips from one workspace. It combines authentication, trip management, itinerary viewing, trip journaling, public sharing, and travel planning utilities in a single web app.

## Core Purpose

The project is built to give travelers a central place to:

- create and manage trips
- store travel dates, destinations, budgets, and descriptions
- upload cover images for trips
- review trip details in a dedicated page
- keep trip-specific notes and journal entries
- share itineraries publicly through a unique link
- explore additional planning tools like budgeting, packing, activities, and itinerary building

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Framer Motion
- Axios
- React Router DOM
- Zustand
- dnd-kit
- Recharts

### Backend

- Node.js
- Express
- Prisma ORM
- PostgreSQL schema design
- JWT authentication
- Multer for file uploads

## Authentication Features

Traveloop includes a complete authentication flow for users.

### Registration

- Users can create an account with name, email, and password.
- Passwords are hashed before storage.
- A JWT token is returned after successful signup.
- The frontend stores the session in local storage for persistence.

### Login

- Existing users can sign in with email and password.
- Invalid credentials are handled with backend validation and error responses.
- A valid login returns a token and user object.

### Session Handling

- Auth state is managed in a shared React context.
- The app restores a previous session from local storage on load.
- Protected routes depend on the stored authentication state.
- The frontend can fetch the current user profile from `/api/auth/me`.

## Trip Management Features

Trips are the main entity in the application.

### Create Trip

Users can create a new trip with:

- title
- destination
- start date
- end date
- budget
- description
- optional cover image

Backend behavior:

- validates required fields
- checks date ordering
- stores uploaded images
- generates a unique trip share token
- associates the trip with the authenticated user

### View Trips

- Users can see all of their trips in a dedicated “My Trips” page.
- Trips are displayed as responsive cards.
- Each card shows title, status, date range, description, destination count, and itinerary summary.
- The page supports loading states, error states, and empty states.

### Edit Trip

- Existing trips can be updated.
- Users can change trip metadata such as title, dates, destination, budget, description, and cover image.
- Old uploaded cover files are cleaned up when replaced.

### Delete Trip

- Users can remove a trip from their workspace.
- Trip deletion also removes associated note data in local fallback mode.
- Uploaded cover images are cleaned up after deletion.

## Trip Details Page

Each trip has a dedicated detail view.

### Included Information

- trip cover image
- title
- destination
- status
- start and end dates
- budget display
- description
- share link tools
- link to the trip journal

### Itinerary Display

- The trip detail page includes an itinerary section.
- If itinerary entries exist, they are shown as a day-by-day list.
- If no entries exist, the UI shows a ready state for future planning.

## Travel Journal and Notes

Traveloop includes a trip-specific journaling feature.

### Notes Functionality

- Users can open a journal for a specific trip.
- Users can add a note for that trip.
- Users can edit an existing note.
- Users can delete a note.
- Notes show updated timestamps.

### Journal Experience

- The journal page is designed as a clean note stream.
- It supports inline editing.
- It includes loading, error, and empty states.

## Public Trip Sharing

Traveloop supports publicly shareable itineraries.

### Share Token

- Each trip has a unique `shareToken`.
- The trip details page can copy a public URL to the clipboard.

### Public Shared Itinerary Page

- Shared itineraries can be viewed without editing access.
- The shared page is designed to present itinerary information in a read-only format.

### Copy Shared Trip

- Authenticated users can copy a shared itinerary into their own workspace.
- The copied version becomes a new trip under the current user.

## Planning Utilities

The project also includes additional travel-planning modules.

### Dashboard

The dashboard acts as a travel workspace landing page and includes:

- travel-themed hero section
- summary cards
- quick navigation
- trip-focused overview experience

### Itinerary Builder

- Includes a drag-and-drop itinerary planning interface.
- Supports multi-stop planning concepts.
- Uses Zustand for local state.
- Uses dnd-kit for drag-and-drop interactions.

### Activity Search

- Includes an activity discovery interface.
- Supports searching and category filtering.
- Uses mock activity data in the frontend.

### Budget Management

- Includes a budgeting page with visual summaries.
- Supports budget-focused dashboards and charts.
- Uses Recharts for visual presentation.

### Packing Checklist

- Includes a checklist interface for packing items.
- Supports adding, toggling, and removing items.
- Organizes entries by category.

### Admin Analytics

- Includes an analytics-oriented page in the frontend structure.
- Extends the project toward reporting and travel insights experiences.

## File Upload Functionality

Trip creation and update flows support file uploads.

### Cover Images

- Users can upload a cover image when creating or editing a trip.
- The backend stores uploads in the project uploads folder.
- Uploaded image paths are returned for frontend display.

## API Features

The backend exposes REST-style endpoints for the frontend.

### Auth Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Trip Endpoints

- `GET /api/trips`
- `POST /api/trips`
- `GET /api/trips/:tripId`
- `PUT /api/trips/:tripId`
- `DELETE /api/trips/:tripId`

### Note Endpoints

- `GET /api/trips/:tripId/notes`
- `POST /api/trips/:tripId/notes`
- `PUT /api/trips/:tripId/notes/:noteId`
- `DELETE /api/trips/:tripId/notes/:noteId`

### Public Sharing Endpoints

- `GET /api/public/trips/:shareToken`
- `POST /api/public/trips/:shareToken/copy`

### Health Endpoint

- `GET /api/health`

## Data and Persistence

Traveloop currently supports two persistence paths in development.

### Prisma and PostgreSQL Design

- The project includes a PostgreSQL Prisma schema for travel planning entities.
- The schema covers users, trips, stops, activities, budgets, checklist items, notes, and shared trips.
- The schema is designed for future database-backed expansion.

### Local Fallback Store

- The backend now includes a file-based fallback datastore for development.
- This allows core flows like registration, login, trips, and notes to work even when PostgreSQL is not running.
- Fallback data is stored locally inside the backend data folder.

## User Experience Features

The frontend focuses on a polished travel-product feel.

### UI/UX Characteristics

- responsive layouts
- animated transitions
- travel-themed visual design
- loading screens
- error states
- empty states
- toast notifications for many actions

## Current Functional Coverage

### Working Core Flows

- user registration
- user login
- session persistence
- trip creation
- trip listing
- trip viewing
- trip updating
- trip deletion
- trip notes and journal entries
- public share URL generation

### Extended Frontend Modules

- dashboard
- itinerary builder
- activity search
- budget management
- packing checklist
- analytics page

Some of these extended modules are more UI-driven today, while the core auth, trip, and notes flows are already wired to the backend.

## Project Structure Summary

### Frontend Areas

- `frontend/src/pages`: route-level pages
- `frontend/src/components`: reusable UI components
- `frontend/src/context`: authentication state management
- `frontend/src/services`: API communication
- `frontend/src/store`: client state such as itinerary builder state

### Backend Areas

- `backend/src/routes`: API route definitions
- `backend/src/controllers`: request/response handlers
- `backend/src/services`: business logic
- `backend/src/middlewares`: auth, errors, uploads
- `backend/src/lib`: Prisma client and local fallback storage
- `backend/prisma`: Prisma schema and seed data

## Summary

Traveloop is a feature-rich travel planning platform that combines:

- user authentication
- trip CRUD operations
- journaling and notes
- public trip sharing
- travel planning utilities
- modern frontend UX
- scalable backend structure

It is already usable as a travel planning app and is structured to grow into a more advanced collaborative platform over time.
