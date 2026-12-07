# Event Ticketing API Examples

Base URL: `http://localhost:3000`

Start the server before running these examples:

```powershell
npm start
```

In PowerShell, use `curl.exe` rather than `curl`.

## 1. Health Check

```powershell
curl.exe -i http://localhost:3000/health
```

Expected response: `200 OK`

```json
{
  "status": "ok"
}
```

## 2. Create an Event

```powershell
curl.exe -i -X POST http://localhost:3000/api/events `
  -H "Content-Type: application/json" `
  -H "x-user-id: organizer-1" `
  --data-raw '{"title":"Tech Conference","city":"Lagos","venue":"Convention Centre","startsAt":"2027-06-15T10:00:00Z"}'
```

Expected response: `201 Created`

Save the returned event `id` for the next requests.

## 3. Add a Ticket Tier

Replace `EVENT_ID` with the event ID returned above.

$eventId = "EVENT_ID"

$json = @{
    name = "General"
    priceCents = 500000
    capacity = 100
} | ConvertTo-Json -Compress

$json | curl.exe -i -X POST "http://localhost:3000/api/events/$eventId/tiers" `
    -H "Content-Type: application/json" `
    -H "x-user-id: organizer-1" `
    --data-binary "@-"

Expected response: `201 Created`

The response includes the tier ID, price, capacity, sold tickets and remaining seats.

Save the returned tier `id`.

## 4. Publish an Event

```powershell
curl.exe -i -X POST http://localhost:3000/api/events/EVENT_ID/publish `
  -H "x-user-id: organizer-1"
```

Expected response: `200 OK`

## 5. Unpublish an Event

```powershell
curl.exe -i -X POST http://localhost:3000/api/events/EVENT_ID/unpublish `
  -H "x-user-id: organizer-1"
```

Expected response: `200 OK`

Publish the event again before continuing with the booking examples.

## 6. List and Search Events

List published events:

```powershell
curl.exe -i "http://localhost:3000/api/events"
```

Search by title or venue:

```powershell
curl.exe -i "http://localhost:3000/api/events?q=Tech"
```

Filter by city:

```powershell
curl.exe -i "http://localhost:3000/api/events?city=Lagos"
```

Filter by date:

```powershell
curl.exe -i "http://localhost:3000/api/events?from=2027-06-01&to=2027-06-30"
```

Filter by maximum ticket price:

```powershell
curl.exe -i "http://localhost:3000/api/events?maxPriceCents=500000"
```

Show only events with available tickets:

```powershell
curl.exe -i "http://localhost:3000/api/events?onlyAvailable=true"
```

Sort by date, price or availability:

```powershell
curl.exe -i "http://localhost:3000/api/events?sort=date"
```

## 7. Get Event Details

```powershell
curl.exe -i http://localhost:3000/api/events/EVENT_ID
```

Expected response: `200 OK`

The response includes the event and its ticket tiers.

## 8. Create a Booking

Replace `TIER_ID` with the ticket tier ID.

$tierId = "TIER_ID"

$json = @{
    tierId = $tierId
    quantity = 2
} | ConvertTo-Json -Compress

$json | curl.exe -i -X POST "http://localhost:3000/api/bookings" `
    -H "Content-Type: application/json" `
    -H "x-user-id: attendee-1" `
    --data-binary "@-"

Expected response: `201 Created`

The booking starts with `PENDING` status.

Save the returned booking `reference`.

## 9. View a Booking

Replace `BOOKING_REFERENCE` with the returned booking reference.

```powershell
curl.exe -i http://localhost:3000/api/bookings/BOOKING_REFERENCE `
  -H "x-user-id: attendee-1"
```

Expected response: `200 OK`

Only the booking owner can view the booking.

## 10. Make a Payment

The payment gateway is simulated. No real card details or money are involved.

### Successful payment

$bookingReference = "BOOKING_REFERENCE"

$json = @{
    paymentToken = "tok_success"
} | ConvertTo-Json -Compress

$json | curl.exe -i -X POST "http://localhost:3000/api/bookings/$bookingReference/pay" `
    -H "Content-Type: application/json" `
    -H "x-user-id: attendee-1" `
    --data-binary "@-"

Expected response: `200 OK`

The booking status becomes `PAID`.

### Declined payment

Use a pending booking:

$bookingReference = "BOOKING_REFERENCE"

$json = @{
    paymentToken = "tok_declined"
} | ConvertTo-Json -Compress

$json | curl.exe -i -X POST "http://localhost:3000/api/bookings/$bookingReference/pay" `
    -H "Content-Type: application/json" `
    -H "x-user-id: attendee-1" `
    --data-binary "@-"

Expected response: `402 Payment Required`

The booking remains `PENDING`, allowing another payment attempt.

## 11. Cancel an Unpaid Booking

Create a pending booking first, then use its reference:

```powershell
curl.exe -i -X POST http://localhost:3000/api/bookings/BOOKING_REFERENCE/cancel `
  -H "x-user-id: attendee-1"
```

Expected response: `200 OK`

The booking becomes `CANCELLED` and its reserved seats are released.

Paid bookings cannot be cancelled through this endpoint in Build 4.

## Error Responses

All API errors use this structure:

```json
{
  "error": {
    "code": "SOLD_OUT",
    "message": "Only 1 ticket(s) left in General."
  }
}
```

Expected status codes:

| Error | HTTP Status |
|---|---:|
| VALIDATION / INVALID_JSON | 400 |
| UNAUTHENTICATED | 401 |
| PAYMENT_DECLINED | 402 |
| FORBIDDEN | 403 |
| NOT_FOUND | 404 |
| SOLD_OUT | 409 |
| INVALID_STATE | 409 |
| INVALID_TRANSITION | 409 |

**Note:** Replace `EVENT_ID`, `TIER_ID` and `BOOKING_REFERENCE` with actual values returned by the API. The `x-user-id` header identifies the caller during Build 4; full authentication and role-based access are introduced later.