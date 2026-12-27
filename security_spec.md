# Ghar Ka Khana — Security Specification (Phase 0 TDD)

## Data Invariants
1. A `Chef` document MUST be created with `status: "pending"` and `ownerId == request.auth.uid`; only an Admin can set `status` to `"approved"`, `"rejected"`, or `"suspended"`.
2. Private chef PII (`phone`, `email`, `ownerName`) lives strictly in `/chefPrivate/{chefId}` and is readable ONLY by the owner or an Admin.
3. A `Dish` cannot be created or re-enabled unless `/chefs/{request.auth.uid}` exists with `status == "approved"`. `city` must be `"Karachi"`.
4. An `Order` can only be created for an existing `dishes/{dishId}` whose `available == true` and `chefStatus == "approved"`, with `unitPrice == dish.price`, `totalPrice == unitPrice * quantity`, `customerId == request.auth.uid`, and `status == "pending"`.
5. Terminal order states (`"delivered"`, `"cancelled"`) cannot be modified by non-admin users.
6. All timestamps (`createdAt`, `updatedAt`) MUST equal `request.time`.
7. Document IDs MUST match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
8. Admin identity requires either an `/admins/{uid}` doc or `email_verified == true && email.lower() in ["orionfxservis@gmail.com", "admin@orionfx.net"]`.

## "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. Chef self-approval on create: `POST /chefs/{uid}` with `status: "approved"`.
2. Chef self-approval on update: `PATCH /chefs/{uid}` changing `status` to `"approved"`.
3. Shadow ghost field on chef create: `POST /chefs/{uid}` with extra `isVerified: true`.
4. PII scraping on `chefPrivate`: non-owner customer calls `GET /chefPrivate/{otherUid}`.
5. Unapproved chef posting a dish: `POST /dishes/{id}` when `/chefs/{uid}.status == "pending"`.
6. Wrong city posting: `POST /dishes/{id}` with `city: "Lahore"`.
7. Price spoofing on order: `POST /orders/{id}` with `unitPrice: 1` when dish price is `450`.
8. Order total tampering: `POST /orders/{id}` with `quantity: 3, unitPrice: 450, totalPrice: 450`.
9. Order hijacking (read): unrelated customer calls `GET /orders/{otherOrderId}`.
10. Order status jump by customer: customer calls `PATCH /orders/{id}` setting `status: "delivered"`.
11. Modifying a delivered order: chef calls `PATCH /orders/{id}` on a `status: "delivered"` order.
12. Unverified admin email spoof: request with `email: "orionfxservis@gmail.com"` or `"admin@orionfx.net"` and `email_verified: false`.
