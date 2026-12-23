# Prisma sync — waiter ordering

Shared DB fields for HostPilot Waiter. Apply DDL from **hotcol-user/BackEnd** (`prisma db push` or migrate). The shared GraphQL API lives in that same folder.

## `tenant_account`

```prisma
  waiterOrderingEnabled Boolean @default(false)
  waiterPaymentApprovalEnabled Boolean @default(false)
```

- `waiterOrderingEnabled` — Apex permit (Café and Restaurant module required).
- `waiterPaymentApprovalEnabled` — Manager/Admin toggle in Waiters & tables.

## `waiter`

```prisma
  passkey  String?  @unique
  isActive Boolean  @default(true)
```

## `Order`

```prisma
  waiterId Int?
  paymentApprovalRequestId Int?
```

## New model `waiter_payment_approval_request`

See `schema.prisma` in hotcol-user/BackEnd.
