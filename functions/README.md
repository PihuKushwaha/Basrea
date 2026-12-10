# Masked calling (Phase 4)

Right now, when a customer taps **Call Owner**, a document is created in the
`callRequests` collection and shows up in **Admin → Calls**. The team can
connect the call manually until a telephony provider is set up.

## To make it automatic

1. Choose a provider (Exotel, Knowlarity or MyOperator). Get a written quote and
   confirm API support, virtual number availability and pricing **in the client's name**.
2. Upgrade the Firebase project to the **Blaze** plan (needed for Cloud Functions;
   set a budget alert first).
3. Add a Cloud Function triggered on `callRequests/{id}` create:
   - read the property → `ownerId` → `users/{ownerId}.phone` (server side only)
   - call the provider's "connect two numbers" API with
     `from = customerPhone`, `to = ownerPhone`, `callerId = <virtual number>`,
     recording **off**
   - update the doc: `status: 'connecting'`, store the provider's call id
4. Add a status-callback HTTP function so the provider can report
   `completed / no-answer / failed`, and save only that metadata.
5. Keep API keys in Firebase secrets (`firebase functions:secrets:set`),
   **never** in the website code or in chat.

Example (Exotel "connect two numbers"), for reference only — check current docs:

```js
// functions/index.js
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { defineSecret } from 'firebase-functions/params'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

initializeApp()
const EXOTEL_SID = defineSecret('EXOTEL_SID')
const EXOTEL_KEY = defineSecret('EXOTEL_KEY')
const EXOTEL_TOKEN = defineSecret('EXOTEL_TOKEN')
const EXOTEL_CALLER_ID = defineSecret('EXOTEL_CALLER_ID')

export const connectCall = onDocumentCreated(
  { document: 'callRequests/{id}', region: 'asia-south1', secrets: [EXOTEL_SID, EXOTEL_KEY, EXOTEL_TOKEN, EXOTEL_CALLER_ID] },
  async (event) => {
    const db = getFirestore()
    const req = event.data.data()
    const prop = (await db.doc(`properties/${req.propertyId}`).get()).data()
    if (!prop?.allowMaskedCall || prop.status !== 'approved') return event.data.ref.update({ status: 'failed' })
    const owner = (await db.doc(`users/${prop.ownerId}`).get()).data()

    const sid = EXOTEL_SID.value()
    const body = new URLSearchParams({ From: req.customerPhone, To: owner.phone, CallerId: EXOTEL_CALLER_ID.value(), Record: 'false' })
    const res = await fetch(`https://api.exotel.com/v1/Accounts/${sid}/Calls/connect.json`, {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(`${EXOTEL_KEY.value()}:${EXOTEL_TOKEN.value()}`).toString('base64') },
      body,
    })
    const json = await res.json()
    await event.data.ref.update({ status: res.ok ? 'connecting' : 'failed', providerCallId: json?.Call?.Sid ?? null })
  },
)
```

Also add server-side rate limiting (e.g. max 3 requests per phone per day)
inside this function before placing the call.
