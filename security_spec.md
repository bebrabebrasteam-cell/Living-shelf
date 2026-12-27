# Security Specification — «Живое избранное»

## 1. Data Invariants
1. Every document under `/users/{userId}/...` belongs strictly to `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
2. `ownerId` and `createdAt` are immutable after creation; `ownerId` must always equal `request.auth.uid` and the path `{userId}`.
3. `createdAt` and `updatedAt` must equal `request.time` on creation; `updatedAt` must equal `request.time` on update.
4. No shadow/unknown fields are accepted on create (`hasAll` + `hasOnly`) or update (`affectedKeys().hasOnly(...)`).
5. Every string field is bounded by `.size()`; every list field (`tags`, `ingredients`) is bounded by `.size() <= MAX` and checks element shape for index 0.
6. Non-empty `collectionId` on item creation must reference an existing shelf under `/users/{userId}/collections/{collectionId}`.
7. User PII (`email`) lives solely in `/users/{userId}/private/profile`, readable only by its owner.
8. Every `allow list` rule enforces `isOwner(userId) && resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user read** — User B executes `get('/users/userA/items/item1')`.
2. **Cross-user list** — User B executes `list('/users/userA/items')`.
3. **Unverified email write** — User A with `email_verified: false` attempts `create('/users/userA/items/item1', validItem)`.
4. **Owner spoofing** — User A creates item at `/users/userA/items/item1` with `ownerId: 'userB'`.
5. **Shadow field on create** — User A adds `{ isAdmin: true }` to `FavoriteItem` payload.
6. **Shadow field on update** — User A updates `title` along with `{ role: 'owner' }`.
7. **ID poisoning** — User A writes to `/users/userA/items/bad$id!with*spaces` or a 200-char doc ID.
8. **Value poisoning (oversized note)** — User A writes a 5000-char `note` exceeding `4000`.
9. **Array flooding (tags)** — User A writes 9 tags (max 8) or non-string `tags[0]`.
10. **Immutable field mutation** — User A attempts to change `createdAt` or `ownerId` during `update`.
11. **Timestamp spoofing** — User A sets `updatedAt` to a client timestamp instead of `request.time`.
12. **Orphaned collection reference** — User A creates an item with `collectionId: 'non_existent_shelf'`.
