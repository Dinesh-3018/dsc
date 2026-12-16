# Dscribe Payment Platform

A card payment page built with React and TypeScript. It covers the full payment lifecycle, including the awkward parts: declined cards, slow banks, lost connections and retries. There is no payment SDK. The gateway is simulated in the frontend.

Live app: https://dsc-navy-six.vercel.app

## Setup

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/Dinesh-3018/dsc.git
cd dsc
npm install
npm run dev
```

Then open http://localhost:5199.

| Command           | What it does                     |
| ----------------- | -------------------------------- |
| `npm run dev`     | Starts the dev server            |
| `npm run build`   | Type checks and builds to `dist` |
| `npm run preview` | Serves the production build      |
| `npm test`        | Runs the unit tests              |
| `npm run lint`    | Runs ESLint                      |

## Test cards

Use any future expiry date and any CVV of the right length.

| Card       | Number              | CVV      |
| ---------- | ------------------- | -------- |
| Visa       | 4242 4242 4242 4242 | 3 digits |
| Mastercard | 5555 5555 5555 4444 | 3 digits |
| Amex       | 3714 496353 98431   | 4 digits |

The result is random and does not depend on the card: about 60% succeed, 25% fail with a reason and 15% time out. To see the lost connection screen, switch the browser to offline in DevTools while a payment is processing.

## Keyboard shortcuts

| Key   | Action                           |
| ----- | -------------------------------- |
| Enter | Pay, when the form is complete   |
| R     | Try a failed payment again       |
| C     | Use another card after a failure |
| N     | Start a new payment              |
| H     | Go to your transactions          |
| D     | Switch between light and dark    |
| ?     | Show the list of shortcuts       |
| Esc   | Close a window                   |

Letters are ignored while you type in a field. They can be turned off in the shortcuts window.

## Folder structure

```
src/
  components/   One file per part of the screen
    ui/         shadcn/ui components
  hooks/        Form state, payment flow, history pages, shortcuts, focus
  services/     mockGateway.ts and the request wrapper with the timeout
  store/        Zustand stores for payments and settings
  types/        Payment and form types
  utils/        Zod schema, formatting, messages and storage
```

## How it works

**Lifecycle.** The store holds one of five states: idle, processing, success, failed or timeout. Components only read that state and show the matching screen.

**Validation.** One Zod schema in `utils/validation.ts` holds every rule, and the form types are inferred from it. The hook runs it on each change and shows a message per field once the user leaves that field, or sooner when more typing cannot fix it.

**Timeout.** `services/paymentService.ts` aborts the request with an `AbortController` after 6 seconds. The mock gateway listens to the signal and stops. A delayed reply would take 8 seconds, so it never arrives.

**Retries and idempotency.** The transaction ID comes from `crypto.randomUUID()` before the first attempt. Every retry sends the same ID and updates the same history entry. After 3 attempts the store refuses another one, so the limit does not depend on a button being disabled. The mock gateway also remembers paid IDs and returns the first result if one is sent again.

**Errors.** A decline is an answer from the gateway. A lost connection is a rejected request. They are handled separately and have different messages. Raw error objects never leave the service.

**Double submission.** The store ignores a new attempt while one is processing, so pressing Enter twice sends one payment.

**History.** Saved in `localStorage`. Only the card type and last 4 digits are stored. The full card number and CVV stay in memory and are never saved.

**Transaction details.** Clicking a transaction opens a window with its details and every attempt. A failed or timed out payment with attempts left can be continued from there, even after a refresh. The card has to be entered again, because it is never saved.

**Long histories.** The list shows 5 at a time with paging and a status filter, so the page stays short with hundreds of entries. If `localStorage` is full or blocked, payments still work and only the saving is skipped.

**The pattern on the card.** It is drawn from the card number as you type. Each transaction gets its own small pattern from its ID, so you can see that a retry is still the same payment.

## Why Zustand

The shared state is small: one status, one active payment and a list. Zustand handles that in one file without a provider, and its `persist` middleware covers the `localStorage` requirement. It can also be read outside React, which makes the double submission check simple. Redux Toolkit would work too, but would add more setup than this app needs. Form values stay in `useState`, because nothing outside the page needs them.

## Assumptions

- Amex numbers are grouped 4-6-5, as printed on the card. Other cards use groups of 4.
- Only Visa, Mastercard and Amex are accepted. Card numbers must also pass the Luhn check.
- The limit per payment is 10,00,000 INR or 10,000 USD.
- A lost connection during a payment counts as one of the 3 attempts. Pressing pay while already offline does not, because nothing is sent.
- "Use another card" keeps the same payment, so the amount is locked and the attempt count continues.
- If the page is closed or refreshed during a payment, the result is unknown. It is saved as a timeout, not as a failure.
- History is kept per browser and is meant for one open tab at a time.
- `crypto.randomUUID()` needs HTTPS or localhost.

## Accessibility

Every input has a visible label, and errors are linked with `aria-describedby`. Focus moves to the new heading when a result appears, and back to the right field when the form returns. When the system asks for reduced motion, the theme changes at once and there is no confetti.
