# TapResto stabilization report

Work was performed locally on `fix/project-stabilization`. The starting working tree was clean. No push, merge or dependency installation was performed.

## Run the application

Use Node.js and npm in the project root. This revision was tested on Windows with Node.js 26.10.0 and the installed dependencies. On a fresh checkout, install the locked dependencies first.

```sh
npm ci
npm start
```

Use the localhost URL printed by the development server. The QA development server used port 3015. Local storage is separate for each browser origin, including the port. Use one tab and switch roles by signing out. The accounts and presentation steps are in [DEMO_GUIDE.md](DEMO_GUIDE.md).

```sh
npm test -- --watchAll=false --runInBand
npm run build
git diff --check
```

The production bundle is written to `build/`. A static host must serve `index.html` for client-side routes. Use localhost or HTTPS for Web Crypto. For a fresh demo, use a new private browsing session.

## Audit and corrections

| Area | Problem and root cause | Correction |
| --- | --- | --- |
| Sign-in and registration | The forms looked for a rejected request on a synchronous Redux action. Emails were compared literally and the original user IDs had a gap. | Read the resulting auth error, normalize email case and spaces, reject duplicates and assign the next unused ID. Only client registration is exposed. |
| Session and privacy | Refresh lost data, logout left the cart intact, and editable email fields determined which records appeared. The logger exposed state and actions. | Restore Redux data from the versioned local key `tapresto-demo-v1`. Clear the session and cart on logout, reset the cart on login and filter histories, confirmations and notifications by client ID. Keep the login email read-only. Remove the logger and disable Redux DevTools for this demo. |
| Credentials | Saving the original user list would have written plaintext passwords. | Use Web Crypto SHA-256 digests for demo credentials. Neither the session user nor the saved form data includes plaintext passwords. These unsalted hashes are unsuitable for real password storage. |
| Navigation | The cart counter and dashboard labels were static elements. Information had no sidebar entry and About lacked its client restriction. | Use router links for the cart, reservations and dish management. Add Information and restrict About. Keep the existing ProtectedRoute, RoleRoute and role-specific shared pages. |
| Checkout | Submission saved only dish names. History repeated the total quantity on each line. Confirmation assumed the last matching order was the right one. | Read the current cart inside a Redux thunk, snapshot each ID, name, image, price and quantity, calculate totals, create a linked pending payment, then empty the cart. A repeated submission sees an empty cart. Look up the confirmation by ID and owner. |
| Order management | Staff views expected strings. Editing replaced the original object and dropped checkout fields. | Use line objects in sample data and all views. Edit quantities per dish, recalculate totals and merge changes. Keep contact details, delivery address, notes and payment method. Update the linked payment amount and customer. Removing an order also removes its payment. |
| Payments | Sample references and amounts disagreed with orders. Manual entry allowed duplicate or unrelated payments. | Match the seeded order numbers and amounts. Select an existing order without a payment and derive the customer and amount. Keep method changes consistent. Check payment dates against the order and today. The client sees changes in My Payments. |
| Reservations | Clients had a history page only. Manager choices were hardcoded and changes could double-book tables. | Share future-time, capacity and overlap checks across the form and staff status controls. The confirmation uses the saved booking ID. The table list counts active and upcoming bookings. Block incompatible capacity, number, status and deletion changes until bookings are moved or cancelled. |
| Dashboard | Sample numbers, date, trends and ranking never changed. | Count Redux customer records, orders and reservations. Sum completed orders, show the four latest bookings by creation order and rank up to three dishes by units in non-cancelled orders. Use the browser date. Remove unsupported growth values. |
| CRUD and inventory | Length-based IDs collided after deletion. Some records used timestamps. Stock quantities mixed units. | Keep increasing counters in each business slice. Check duplicate dish names, emails, inventory names and table numbers. Validate required fields, positive prices and guest counts, dates and whole pieces or boxes. Group stock by unit. |
| Tasks, profiles and reviews | Tasks and reviews were page-local. The saved address did not return on the next login. | Store tasks and reviews in Redux. Persist profile changes and reuse the delivery address. Reviews are public within the demo. |
| Contact and password recovery | Messages implied an external action or saved request. | Indicate the simulation and state that no message or recovery email was sent. Mark the payment simulation in the forms. |
| Presentation | Global heading styles obscured dark backgrounds. The collapsed sidebar covered content. Fixed grid minima overflowed at 320 px. External images could fail. | Keep the green, cream and gold palette. Adjust contrast, sidebar offset, popup sizing, page padding, form spacing, badges and flexible grids. Use local restaurant images and a dish fallback. Remove the misplaced remote font import and retain the font stacks. |
| Test setup | Jest could not resolve `react-router/dom`, and the starter test looked for a removed React link without a Provider. | Map the router subpath to the CommonJS file installed with the locked React Router DOM version. Supply text encoders to jsdom and test the real store and routes. |

## Verification

- The initial test run failed before any test executed with `Cannot find module 'react-router/dom'`. During implementation a build caught an invalid operator in the inventory badge. Both issues were corrected before the final runs.
- `npm test -- --watchAll=false --runInBand` passed **17 of 17 tests** in one suite. Coverage includes registration, login failure and success, storage, cart updates, checkout, duplicate submissions, payment linkage, order edits and IDs, reservation boundaries including midnight, five role redirects and seven additional CRUD cases.
- `npm run build` compiled successfully. The final main JavaScript bundle was 151.67 kB gzipped. The development server compiled successfully and returned HTTP 200. The development tooling emitted two webpack-dev-server middleware deprecation notices.
- The interactive browser connection was unavailable. A temporary local test harness served the production build to isolated headless Chrome profiles. The final workflow passed at **320, 768 and 1366 CSS pixels**. An earlier 320 px run exposed order and reservation overflow. The reruns detected no page-level horizontal overflow at the sampled steps, broken loaded images, uncaught application errors or calls to console.error or console.warn. Jest reported no React warnings. The harness is outside the repository.
- Browser checks covered failed and successful login, registration, refresh, both logout paths, a second client's empty histories and cart, navigation, notifications, profiles, reviews, contact and recovery messages. The run exercised menu search, category filtering, all four initially available dishes, removal, quantity increase, clear, checkout, confirmation and history. Two salmon portions and one salad totaled 365 MAD. A manager edit to three salmon portions changed the client's payment to 510 MAD.
- Booking checks included the saved confirmation, exclusion of a table one hour later, employee confirmation and client visibility. Employee checks also covered order completion, search, status filters and task creation, completion and deletion. Manager checks covered dashboard navigation and revenue, searches, filters where present, opening and cancelling forms, creation, editing, reopening and deletion across all eight management sections. The client saw the Paid status after the manager changed it.
- `git diff --check` passed. Existing source comments were preserved and no source comments were added.

## Files and Git summary

The tracked diff against the starting branch contains **51 files, 641 insertions and 445 deletions**, including removal of the logger. Seven new source files add 176 lines. Git's unstaged diff excludes those files and the two new guides. Changes remain uncommitted.

| Directory | Modified, removed or added files |
| --- | --- |
| Root and src | package.json, App.jsx, App.test.js, setupTests.js, assets/styles/index.css, BUG_FIX_REPORT.md, DEMO_GUIDE.md |
| src/components/layout | AppLayout.jsx, Navbar.jsx, Sidebar.jsx |
| src/pages/admin | Customers.jsx, Dashboard.jsx, Dishes.jsx, Employees.jsx, Inventory.jsx, Orders.jsx, Payments.jsx, Reservations.jsx, Tables.jsx |
| src/pages/auth | ForgotPassword.jsx, Login.jsx, Register.jsx |
| src/pages/client | About.jsx, Cart.jsx, Checkout.jsx, Contact.jsx, Home.jsx, Info.jsx, Menu.jsx, MyOrders.jsx, MyReservations.jsx, OrderConfirmation.jsx, Payments.jsx, Profile.jsx, ReservationConfirmation.jsx, Reviews.jsx, new BookingForm.jsx |
| src/pages/employee | MyTasks.jsx, Orders.jsx, Profile.jsx, Reservations.jsx |
| src/redux | authSlice.js, cartSlice.js, customerSlice.js, dishSlice.js, employeeSlice.js, inventorySlice.js, orderSlice.js, paymentSlice.js, reservationSlice.js, reviewSlice.js, store.js, removed loggerMiddleware.js, new checkout.js, storage.js and taskSlice.js |
| src/utils | New booking.js, date.js and password.js |

## Remaining limitations and decisions

- This is simulated frontend authentication. Anyone with access to browser storage can read or modify demo data and roles. Use fictitious information only. There is no backend, secure authorization, money transfer, email delivery or real password recovery.
- Storage is local to one origin. No concurrent tab or device synchronization is implemented. If storage is blocked or full, the app can continue in memory and changes may be lost on refresh.
- Reservations last **90 minutes** because no duration was specified. Adjacent slots are allowed. Pending and confirmed bookings hold a slot. Cancelled bookings release it. Manually occupied or reserved tables stay unavailable until marked Available. Time uses the browser clock. Opening hours are informational and are not enforced.
- Manager customer and employee records are business directories independent of login accounts. Dashboard customer count follows the directory. Manager-created walk-in orders are separate from client histories. Completed-order revenue and paid transactions measure different things.
- Automated browser checks used the production bundle and DOM actions. They do not establish pixel-perfect appearance, touch behavior, every possible invalid entry or compatibility across all browsers. The Jest mapper depends on the current lockfile layout. A fresh dependency install was not tested.
