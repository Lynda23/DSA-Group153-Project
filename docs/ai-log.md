# AI Usage Log

## Build 1 — Domain Core in Terminal

### 1. What I asked AI
I used AI assistance to help design and implement the foundational domain components for the Event Ticketing and Booking Platform.

My requests covered:
- Creating a suitable project structure.
- Implementing unique IDs and booking reference codes.
- Designing ticket inventory with capacity validation.
- Implementing a FIFO waitlist using a linked list.
- Creating Event, TicketTier and Booking models.
- Implementing a BookingService for booking creation, cancellation, reference lookup and waitlist management.
- Creating a terminal demonstration and a booking lookup benchmark.

### 2. What AI suggested
AI provided JavaScript implementations using ES modules and Node.js.

The implementation included:
- `Map` for efficient booking lookup.
- A linked-list-based waitlist queue.
- Inventory validation to prevent bookings beyond available capacity.
- Whole minor currency units for ticket prices.
- Custom application errors for invalid bookings, sold-out inventory and missing records.
- A benchmark comparing `Array.find()` with `Map.get()`.

### 3. What needed correction or review
During development, I identified areas that required clarification or adjustment:

- The initial waitlist implementation needed to use a linked list rather than an array because the project specification explicitly required a linked-list FIFO queue.
- The booking service needed to be placed in the `src/services/` directory rather than the domain directory.
- I clarified that code and documentation from a separate classroom project were not requirements for this capstone.
- I reviewed the proposed implementations to avoid unnecessary complexity and keep the code aligned with the project specification.

### 4. What I changed and verified
I reviewed, adapted and saved the implementations in the appropriate project files.

I verified the following:

- Ada successfully booked two tickets out of three available.
- Bayo's request for two tickets was rejected because only one ticket remained.
- Chika successfully booked the final ticket.
- Bayo and Dara joined the waitlist in FIFO order.
- Ada's booking could be retrieved using its reference code.
- Cancelling Ada's booking released the two reserved tickets.
- Bayo was correctly identified as the next person on the waitlist.

### 5. Benchmark results

I compared `Array.find()` and `Map.get()` using 500 booking lookups.

| Total bookings | Array.find() | Map.get() |
|---|---:|---:|
| 100,000 | 215.492 ms | 0.457 ms |
| 200,000 | 535.564 ms | 0.806 ms |

The results demonstrated that `Map.get()` provided significantly faster average lookup performance as the number of bookings increased.

### 6. What I learned
Through this Build, I gained practical experience with:

- JavaScript classes and ES modules.
- Node.js project structure.
- Maps and their average O(1) lookup performance.
- Linked lists and FIFO queues.
- Input validation and custom errors.
- Inventory management and booking operations.
- Basic performance benchmarking and Big O complexity.

I reviewed and tested the code rather than treating AI-generated suggestions as automatically correct.