SlotSwapper - A Peer-to-Peer Time Slot Scheduling App

Project Overview

SlotSwapper is a full-stack web application built for an assignment. The core concept is a peer-to-peer time-slot scheduling system where users can mark their busy calendar slots as "swappable." Other users can then browse these available slots and request a trade for one of their own swappable slots.

This project is built from scratch and features a complete Node.js backend with a MongoDB database, and a dynamic, responsive React frontend.

Technology Stack

Backend: Node.js, Express.js

Frontend: React.js (with React Hooks)

Database: MongoDB (with Mongoose)

Authentication: JSON Web Tokens (JWT)

Styling: Tailwind CSS (loaded via CDN) for a modern, professional UI.

Features

Full user authentication (Sign Up / Login) with JWT.

A secure, protected dashboard for managing events.

Users can Create new calendar events (slots).

Users can Update their events to be "BUSY", "SWAPPABLE", or "SWAP_PENDING".

A Marketplace page that shows all SWAPPABLE slots from other users.

A full Swap Request system:

Users can request a swap by offering one of their own swappable slots.

Slots involved in a request are marked as SWAP_PENDING and locked.

A Requests Page showing:

Incoming Requests: Users can "Accept" or "Reject" swap offers.

Outgoing Requests: Users can see the status of swaps they have offered.

If a swap is Accepted, the backend automatically exchanges the owners of the two event slots.

If a swap is Rejected, both slots are set back to "SWAPPABLE".

A professional, animated frontend with hover effects and a cursor particle animation.

How to Run This Project Locally

Prerequisites:

Node.js installed

MongoDB Community Server installed and running on your machine.

1. Backend Setup

# 1. Go into the backend folder
cd backend

# 2. Install all necessary packages
npm install

# 3. Create a .env file in the /backend folder and add these lines:
# MONGO_URI=mongodb://localhost:27017/slotswapper
# JWT_SECRET=mysecretkey

# 4. Start the backend server
npm start
# The server will be running on http://localhost:5000


2. Frontend Setup

(In a new, separate terminal)

# 1. Go into the frontend folder
cd frontend

# 2. Install all necessary packages
npm install

# 3. Start the frontend React app
npm start
# The application will open in your browser at http://localhost:3000


API Endpoints

Method

Endpoint

Protection

Description

POST

/api/auth/signup

Public

Creates a new user.

POST

/api/auth/login

Public

Logs in a user and returns a JWT.

GET

/api/events

Protected

Gets all events for the logged-in user.

POST

/api/events

Protected

Creates a new event for the logged-in user.

PUT

/api/events/:id/status

Protected

Updates an event's status (e.g., to SWAPPABLE).

GET

/api/swap/swappable-slots

Protected

Gets all SWAPPABLE slots from other users.

GET

/api/swap/swap-requests

Protected

Gets all incoming/outgoing requests for the user.

POST

/api/swap/swap-request

Protected

Creates a new swap request.

POST

/api/swap-swap-response/:requestId

Protected

Allows a user to Accept or Reject a request.

Assumptions & Design Choices

Single-File Frontend: For simplicity of development and styling, the entire React frontend (all components, logic, and API calls) is contained within frontend/src/App.js.

No React Router: To simplify state management for a single-file app, I used React's useState to manage the current "page" instead of installing react-router-dom.

Tailwind CDN: To avoid complex build steps, Tailwind CSS is loaded via the CDN link in frontend/public/index.html.

Local Deployment: The application is built to be run locally. The API URL is hard-coded in the frontend to http://localhost:5000/api.