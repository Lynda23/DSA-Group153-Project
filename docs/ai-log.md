# AI Usage Log

## Build 1 — Domain Core in Terminal

I used AI assistance to:
- Create the project structure and implement the core domain classes.
- Implement ticket inventory and booking capacity validation.
- Generate unique IDs and booking reference codes.
- Implement a FIFO waitlist using a linked list.
- Develop the booking service.
- Create the terminal demonstration and performance benchmark.

## Build 2 — Search, Sorting and First Tests

I used AI assistance to:
- Implement event searching by title, description and venue.
- Implement date and alphabetical sorting.
- Create automated tests using Node's built-in test runner.
- Test search behaviour, sorting order, stability and input validation.
- Identify and correct missing date values in the test data.

## Build 3 — Architecture, State Machine and Server Skeleton

I used AI assistance to:
- Implement a booking lifecycle state machine with valid status transitions.
- Update the booking domain model and booking service to support state transitions.
- Create a Node.js HTTP server using the built-in HTTP module.
- Implement a request handler for the `/health` endpoint and static files.
- Test the health endpoint and homepage through HTTP requests.
- Run the existing test suite, booking demo and lookup benchmark to check for regressions.

The server returned HTTP 200 for both the health endpoint and homepage. All 25 automated tests passed. The booking demo and benchmark also completed successfully.

## Build 4 — Working REST API (In Memory)

I used AI assistance to:
- Implement an asynchronous in-memory repository for events, ticket tiers and bookings.
- Create event and booking services to handle application business rules.
- Implement REST API routes for creating events, adding ticket tiers, publishing events, searching events and managing bookings.
- Implement a mock payment gateway for successful and declined payments without processing real card details.
- Add ownership checks to prevent users from accessing or modifying other users' bookings and events.
- Implement consistent API error responses and appropriate HTTP status codes.
- Create API integration tests using Node's built-in test runner and a real HTTP server.
- Create API usage examples covering the available endpoints.
- Identify and correct an issue where request data could override the organizer or attendee ID supplied through the request header.

The API integration test covers the event creation, ticket tier, publishing, search, booking, payment and cancellation workflow. It also checks authentication, ownership restrictions, declined payments and seat release.

All 26 automated tests passed after the corrections.
## Build 5 � SQLite and Overselling Fix

I used AI assistance to:
- Create the SQLite database schema for users, events, ticket tiers and bookings, including primary keys, foreign keys, unique constraints and inventory validation.
- Implement the database connection using Node.js's built-in `node:sqlite` module.
- Create a SQLite repository with parameterised queries while preserving the existing repository interface.
- Update the application server to use SQLite for persistent storage.
- Implement an atomic database inventory update to prevent multiple attendees from booking the last available ticket.
- Create a database seeding script and an overselling demonstration script.
- Create an automated test that sends 50 simultaneous booking attempts for one remaining ticket.
- Update booking and event services to persist booking status, cancellations, ticket inventory and event publication changes.
- Verify that database records remain available after closing and reopening the connection.
- Add a `.gitignore` file to exclude local SQLite database files and environment files.

The overselling demonstration confirmed that exactly 1 of 50 booking attempts succeeded, while the other 49 were rejected with SOLD_OUT. The database recorded exactly 1 booking and 1 seat sold.

All 27 automated tests passed, including the overselling test. The SQLite persistence check also confirmed that event records survived closing and reopening the database.

## Build 6 - Frontend on Mock Data

I used AI assistance to:
- Build a responsive homepage using HTML, CSS and vanilla JavaScript.
- Create mock event data for five published events across Nigerian cities.
- Implement event browsing, searching, city filtering, date filtering and maximum-price filtering.
- Implement sorting by date, ticket price and ticket availability.
- Create an event details page with ticket type selection and quantity validation.
- Implement mock booking creation and simulated card payments without processing real payments.
- Handle declined payments and allow payment retries.
- Implement a 10-minute checkout countdown and booking expiry.
- Release reserved tickets when an unpaid checkout expires.
- Display booking confirmation and a unique booking reference after successful payment.
- Keep mock data access inside the frontend API module and use textContent for dynamic content.
- Test the frontend manually in the browser and check JavaScript syntax.

Manual browser testing confirmed that event browsing, search, filters, sorting, ticket selection, declined payments, successful payments and checkout expiry worked as expected.

All 27 existing automated tests passed after the frontend implementation. No existing backend test regressions were detected.
