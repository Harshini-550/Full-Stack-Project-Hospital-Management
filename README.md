# Advanced Hospital Management System

Full-stack MERN hospital management system with JWT auth, role-based access, appointments, live queues, billing PDF export with jsPDF, notifications, analytics, search, filters, and smart appointment recommendations.

The app now includes two experiences:

- Public hospital website: `/`, `/about`, `/doctors`, `/contact`
- Protected dashboard: `/dashboard`, `/dashboard/appointments`, `/dashboard/patients`, `/dashboard/doctors`, `/dashboard/billing`

## Project Structure

```text
Root/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── services/
│   └── server.js
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── hooks/
        └── pages/
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend environment file:

```bash
copy backend\.env.example backend\.env
```

3. Create frontend environment file:

```bash
copy frontend\.env.example frontend\.env
```

4. Start MongoDB locally, then seed sample data:

```bash
npm run seed
```

5. Run the backend and frontend in two terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Backend runs on `http://localhost:5000`. Frontend runs on `http://localhost:5173`.

## Demo Accounts

All seeded users use password `password123`.

| Role | Email |
| --- | --- |
| Admin | `admin@hms.com` |
| Doctor | `asha.rao@hms.com` |
| Doctor | `vikram.mehta@hms.com` |
| Patient | `riya@demo.com` |

## MongoDB Schemas

### User

Fields: `name`, `email`, `password`, `role`, `phone`, `active`, timestamps.

Roles: `admin`, `doctor`, `patient`.

### Doctor

Fields: `user`, `specialization`, `licenseNumber`, `consultationFee`, `profileImage`, `experienceYears`, `room`, `active`, `availabilitySlots`.

Availability slot: `date`, `startTime`, `endTime`, `maxPatients`.

### Patient

Fields: `user`, `name`, `email`, `phone`, `dob`, `gender`, `address`, `bloodGroup`, `allergies`, `emergencyContact`, timestamps.

### Appointment

Fields: `doctor`, `patient`, `slotId`, `date`, `startTime`, `endTime`, `status`, `queueNumber`, `reason`, `diagnosis`, `prescription`, `notes`, timestamps.

Statuses: `pending`, `checked_in`, `in_progress`, `completed`, `cancelled`.

### Bill

Fields: `patient`, `appointment`, `charges`, `total`, `status`, `paidAt`, timestamps.

Charge: `description`, `amount`.

### Notification

Fields: `user`, `title`, `message`, `type`, `read`, timestamps.

Types: `booking`, `status`, `billing`, `system`.

### HospitalInfo

Fields: `name`, `address`, `contact`, `email`, `description`, `mission`, `vision`, `facilities`, timestamps.

## API Endpoints

All protected endpoints require `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user profile |

### Public Website

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/hospital` | Public hospital info |
| GET | `/api/doctors/public` | Public doctor listing |

### Doctors

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/doctors?search=&specialization=` | List/search doctors |
| POST | `/api/doctors` | Add doctor, admin only |
| GET | `/api/doctors/:id` | View doctor |
| PUT | `/api/doctors/:id/availability` | Replace availability slots |
| DELETE | `/api/doctors/:id` | Soft-delete doctor |
| GET | `/api/doctors/:id/appointments` | Doctor appointment list |

### Patients

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/patients?search=` | List/search patients |
| POST | `/api/patients` | Add patient |
| GET | `/api/patients/:id` | View patient |
| PUT | `/api/patients/:id` | Update patient |
| DELETE | `/api/patients/:id` | Soft-delete patient |
| GET | `/api/patients/:id/history` | Medical history timeline |

### Appointments

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/appointments?status=&doctor=&patient=&date=` | List/filter appointments |
| POST | `/api/appointments` | Book appointment |
| GET | `/api/appointments/recommendations?specialization=&date=` | Smart slot recommendations |
| PATCH | `/api/appointments/:id/status` | Update appointment status |

### Billing

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/bills?patient=` | List bills |
| POST | `/api/bills` | Generate bill |
| POST | `/api/bills/:id/charges` | Add charge |
| PATCH | `/api/bills/:id/status` | Mark paid/unpaid/void |
| GET | `/api/bills/:id/pdf` | Export bill PDF |

### Notifications and Analytics

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/notifications` | User notifications |
| PATCH | `/api/notifications/:id/read` | Mark notification read |
| GET | `/api/analytics` | Revenue, appointments, workload charts |

## Real-Time Events

Socket.io server runs with the backend.

Client emits:

```js
socket.emit("join", { userId, role });
```

Server emits:

| Event | Payload |
| --- | --- |
| `queue:update` | `{ doctorId, queue }` |
| `notification:new` | Notification document |

## Implementation Steps

1. Backend setup: Express, MongoDB connection, security middleware, environment configuration.
2. Models: User, Doctor, Patient, Appointment, Bill, Notification.
3. Authentication: registration, login, JWT middleware, role authorization.
4. CRUD APIs: doctors, patients, appointments, bills, notifications.
5. Appointment logic: slot capacity checks, duplicate prevention, queue number assignment.
6. Real-time queue: Socket.io rooms and queue broadcasts after booking/status changes.
7. Smart recommendation: available doctor slots ranked by current load.
8. Billing: bill creation, extra charges, payment status, PDF export.
9. Frontend: React functional components, Context API auth, Axios API client, sidebar, forms, tables, charts.
10. Analytics: revenue, appointments per day, appointment status, doctor workload.

## Sample Booking Payload

```json
{
  "doctorId": "DOCTOR_OBJECT_ID",
  "patientId": "PATIENT_OBJECT_ID",
  "slotId": "DOCTOR_SLOT_OBJECT_ID",
  "reason": "Fever and fatigue"
}
```

## Production Notes

- Replace `JWT_SECRET` with a long random secret.
- Use MongoDB Atlas or a managed MongoDB replica set for production.
- Put the backend behind HTTPS.
- Add request validation with a schema library before public deployment.
- Restrict CORS to the production frontend URL.
- Frontend bill downloads use `jsPDF`; run `npm install --prefix frontend` after pulling dependency changes.
