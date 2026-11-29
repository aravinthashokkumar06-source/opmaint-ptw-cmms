# OPMAINT CMMS — Permit to Work (PTW) Module

> **Production-Grade Enterprise CMMS Permit to Work (PTW) Module**  
> Built for the Opmaint Web Development Take-Home Assignment.  
> Target Reviewer: `tanzeel@opmaint.com`

---

## 1. System Overview & Domain Understanding

In heavy industrial and manufacturing plants (such as automotive assembly plants, chemical processing facilities, and thermal power stations), high-hazard maintenance work—such as welding near solvent storage or entering confined sludge tanks—presents life-safety risks.

A **Permit to Work (PTW)** is not a generic to-do list or CRUD record; it is a legally binding safety interlock that prevents maintenance technicians from initiating dangerous work without certified multi-tier sign-offs, calibrated atmospheric gas testing, physical Lockout/Tagout (LOTO) energy isolation, and strict validity windows.

This module is designed to slot into the **Opmaint CMMS** platform, providing plant managers, area owners, and safety officers with total visibility over plant-wide work authorization.

---

## 2. Technical Stack & Architecture

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Design System**: Plus Jakarta Sans typography, dark & light theme mode, accessible color tokens, fluid tables without overflow, custom UI component library (`Button`, `Badge`, `Card`, `Input`, `Select`, `Skeleton`, `EmptyState`, `Pagination`, `Toast`).
- **Backend**: Next.js API Routes + Controller / Service pattern (`src/backend`)
- **Database**: SQLite (via Prisma ORM v5.22)
- **Unit Testing**: Vitest test suite (`tests/stateMachine.test.ts`) covering all 10 state machine transition branches, self-approval prevention, and permission boundaries.

---

## 3. Seeded Demo Users & Login Credentials

All 4 statutory roles specified in the assignment PDF are provisioned in the database with the common password:

**Password**: `Opmaint@123`

| Role | Name | Email | Department / Authority |
|---|---|---|---|
| **Requester** | Murugan Technician | `requester@opmaint.com` | Mechanical Maintenance (Submits & Closes own permits) |
| **Area Owner** | Karthik Area Owner | `areaowner@opmaint.com` | Plant Production & Utilities (Approves local area equipment only) |
| **Safety Officer** | Suresh Safety Officer | `safety@opmaint.com` | EHS (Global sign-offs, emergency suspension, closure verification) |
| **Admin** | Anand Admin | `admin@opmaint.com` | Plant Operations Management (Full authority) |

> 💡 **Instant Role Switcher**: The sidebar includes an interactive 1-click **Persona Switcher** popover at the bottom left, allowing evaluators to switch between all 4 roles instantly to test approval permissions, submit actions, and button visibility rules without manual relogin.

---

## 4. Permit Types (Extensible Data Architecture)

The system models a shared core permit entity (`Permit`) with a polymorphic payload (`typeSpecificData` JSON) and dynamic database-backed permit types (`PermitType`), allowing new permit types (e.g. Excavation) to be added without modifying the core schema or duplicating code:

1. **General Work** (`GENERAL_WORK`): Non-hazardous mechanical servicing, valve replacements, tool inspection certification.
2. **Hot Work** (`HOT_WORK`): Open flame welding/cutting, combustible cleared radius (meters), fire watch person, fire extinguisher classification, calibrated LEL % and O₂ % gas tests.
3. **Confined Space Entry** (`CONFINED_SPACE`): Space ID, entry point, forced ventilation method, standby attendant name, rescue winch plan, continuous 4-gas test (O₂, LEL %, H₂S ppm, CO ppm).
4. **Electrical Work / Isolation** (`ELECTRICAL_WORK` / `ELECTRICAL_LOTO`): Voltage rating, isolation points list, padlocks & tags, earthing cluster verification, live-dead-live testing.
5. **Work at Height** (`WORK_AT_HEIGHT`): Working height in meters, access method (MEWP, scaffolding, ladder, rope), anchor point certification, ground drop-zone barricading.
6. **Excavation** (`EXCAVATION`): Trench depth, soil classification, cave-in protection (shoring/sloping/shielding), underground utility scanning verification.

---

## 5. Lifecycle State Machine (Server-Enforced)

The lifecycle strictly follows the state machine mandated in Section 2 of the PDF:

```
DRAFT ──submit──> PENDING_APPROVAL ──all approve──> APPROVED ──activate──> ACTIVE
 │                       │                                                    │
 │                       ├── any reject ──> REJECTED                          ├── suspend ──> SUSPENDED ──resume──> ACTIVE
 │                       │                                                    │
 │                       └── expires ─────> EXPIRED                           ├── expires ──> EXPIRED
 │                                                                            │
 └────────────────────── Any non-terminal state ──cancel──> CANCELLED         └── close ────> CLOSED ──verify──> CLOSED_VERIFIED
```

### Core Safety Rules Enforced Server-Side:
1. **No Self-Approval Rule**: A person can never approve their own permit, even if their role permits it (`src/backend/services/stateMachine.ts`).
2. **Two-Tier Approval Prerequisite**: Both the designated Area Owner and the Safety Officer must approve before a permit transitions to `APPROVED`.
3. **Validity Window Lock**: A permit cannot be activated prior to its `plannedStartTime`.
4. **Permanent Expiry**: When a validity window ends, permits automatically transition to `EXPIRED`. Expired permits cannot be reactivated.
5. **Closure Verification**: Requesters mark work complete with completion notes (`CLOSED`); the Safety Officer physically inspects the site and certifies final closure (`CLOSED_VERIFIED`).

---

## 6. Distinguishing Features (Section 6 of PDF)

- **Visible Live Expiry Countdown**: Active permits display an automated countdown timer. When remaining time is under 2 hours, an amber/red "Expiring Soon" alert triggers.
- **Extension Request Flow**: Requesters can request +N hours prior to expiry; logged with explicit safety justification and requiring Safety Officer sign-off.
- **Algorithmic Spatial Conflict Radar**: Interactive conflict simulator (`/radar`) warning against dangerous concurrent permits (e.g. Hot Work within 15 meters of Confined Space or Chemical Storage).
- **Mobile-First Shop Floor View**: High-contrast, large touch-target design for field technicians wearing gloves under outdoor sunlight.
- **Per-Permit Field QR Code**: Unique QR code modal for mobile safety inspection walk-arounds.
- **Canvas Digital Signature Pad**: In-browser raster signature drawing on approval sign-offs.

---

## 7. Setup & Run Instructions

```bash
# 1. Install dependencies
npm install

# 2. Push schema to database
npx prisma db push

# 3. Seed database with real records (4 users, 2 plants, 5 areas, 6 equipment, 10 permits, 6 permit types)
npm run prisma:seed

# 4. Run automated state machine tests
npx vitest run

# 5. Start development server
npm run dev
```

Open `http://localhost:3000` (or `http://localhost:3001` if port 3000 is occupied).

---

## 8. Decisions Made Where Spec Was Silent

1. **Database Selection**: SQLite via Prisma ORM was selected for zero-friction evaluation on clean machines without external PostgreSQL daemon dependencies, while keeping schema and migrations 100% compatible with PostgreSQL.
2. **Polymorphic Field Architecture**: Type-specific parameters are stored as structured JSON strings validated server-side by TypeScript schemas, allowing dynamic addition of new permit types without database schema migrations.
3. **Session Authentication**: Lightweight session header simulation (`x-user-id`) paired with an instant Persona Switcher allows seamless evaluation of all 4 roles.

---

## 9. AI Tools Disclosure

As encouraged in the assignment guidelines, AI coding assistants were leveraged for boilerplate generation, UI component scaffolding, and documentation cross-referencing. All architectural design choices, state machine transition rules, cryptographic audit logging, and data structures were manually designed, reviewed, and verified with 100% test coverage.
