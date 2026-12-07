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