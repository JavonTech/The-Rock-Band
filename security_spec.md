# Security Specification & Dirty Dozen Payloads

## Data Invariants
1. **CMS Ownership**: Only verified team admins (`admins/{uid}` or bootstrapped verified owner email `jn@javontech.com`) may modify `siteContent`, `shopifyConfig`, `shows`, `merch`, `socialPosts`, or `admins`.
2. **PII Isolation**: `bookings` (contactName, contactEmail, offerAmount) and `orders` (customerName, customerEmail, shippingAddress) contain PII and are strictly unreadable (`get`, `list`) and unmodifiable (`update`, `delete`) by the public or non-admin users unless the authenticated user matches `submittedByUid`.
3. **Immutable Booking & Order Initial States**: Publicly created `bookings` must initialize `status == 'pending'`, and `orders` must initialize `status == 'confirmed'`. Non-admins cannot transition status.
4. **Server Timestamp Integrity**: All `createdAt` and `updatedAt` timestamps on write operations must match `request.time`.
5. **Strict Schema & ID Guards**: Every document ID path variable is validated (`^[a-zA-Z0-9_-]+$`, `<= 128`), and every string/list field has explicit type and size limits (`hasAll` + `hasOnly`).

## The Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated CMS Write**: Non-admin attempts `setDoc` on `/siteContent/main` -> DENIED.
2. **Shadow Field Injection on Booking**: Public booking payload includes extra ghost key `isApproved: true` -> DENIED (`hasOnly` check).
3. **Privilege Escalation on Booking Create**: Public booking payload sets `status: 'approved'` instead of `'pending'` -> DENIED.
4. **Email Spoofing Attack**: User with unverified email (`email_verified: false`) matching admin email attempts write on `/shows/show1` -> DENIED.
5. **PII Scraping List**: Non-admin attempts `getDocs(collection(db, 'bookings'))` -> DENIED.
6. **PII Get by Non-Owner**: Non-admin attempts `getDoc(doc(db, 'orders', 'order1'))` -> DENIED.
7. **ID Poisoning**: Attacker writes `/bookings/${'a'.repeat(200)}` -> DENIED (`isValidId`).
8. **Timestamp Forgery**: Attacker sends past timestamp in `createdAt` on `/bookings/b1` -> DENIED (`request.time`).
9. **Array Bombing**: Attacker sends 50 variants on `/merch/m1` -> DENIED (`variants.size() <= 10`).
10. **Self-Admin Promotion**: Signed-in non-admin attempts `setDoc(doc(db, 'admins', uid), ...)` -> DENIED.
11. **Order Status Tampering**: Non-admin attempts `updateDoc` on `/orders/o1` to change `status: 'shipped'` -> DENIED.
12. **Shopify Config Hijack**: Non-admin attempts `updateDoc` on `/shopifyConfig/public` to point `storeDomain` to attacker store -> DENIED.
