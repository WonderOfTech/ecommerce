# Submission

## Team

- Nguyen Huynh Thien Buu (WonderOfTech)

## Repository

https://github.com/WonderOfTech/ecommerce

## URL

http://localhost:5173

## Extras built

- Sort products by price (ascending / descending) and by battery percentage
- Cart persists after a browser refresh (localStorage)
- Checkout validates phone number (10 digits, starts with 0) and email format
- Delete a product in admin, with confirmation dialog
- Change order status in admin; cancelling an order restores stock
- Order lookup: customer enters phone number and sees their orders and status
- Admin overview: total revenue (excluding cancelled orders), order count, devices with stock ≤ 3

## Not finished

-

## Extra setup

Standard setup only:

```
npm install
```

Then in two terminals:

```
# Terminal 1 — backend
cd D:\DuAnCaNhan\take-ownership
.\.venv\Scripts\activate
uvicorn backend.main:app --reload --port 8000

# Terminal 2 — frontend
cd D:\DuAnCaNhan\take-ownership\frontend
npm run dev
```

Open http://localhost:5173.
