# 🚀 Event Staffing Platform API Documentation

This document provides everything you need to test both the **Customer App** and **Worker App** backends using Postman.

---

## ⚙️ Initial Setup
- **Base URL**: `http://localhost:5000` (or your machine IP `http://192.168.121.40:5000`)
- **Important**: Every single URL below **MUST** start with `/api`.

### 🔑 How to Authenticate (Required for most routes)
1. **Login**: Run the `POST /api/auth/verify-otp` API first.
2. **Copy Token**: Copy the long string from the `"token"` field in the response.
3. **In Postman**:
   - Go to the **Authorization** tab.
   - Select **Type: Bearer Token**.
   - Paste the token into the **Token** field.
   - *If you don't do this, you will get a "You are not logged in!" error.*

---

## 👥 Customer App APIs (`role: USER`)

### 1. Send OTP
- **Method**: `POST`
- **URL**: `/api/auth/send-otp`
- **Body**: `{"phone": "9876543210", "role": "USER"}`

### 2. Verify OTP
- **Method**: `POST`
- **URL**: `/api/auth/verify-otp`
- **Body**: `{"phone": "9876543210", "otp": "123456", "role": "USER"}`

### 3. Search Available Workers
- **Method**: `GET`
- **URL**: `/api/workers?skill=waiter&isAvailable=true`
- **Note**: Copy the `id` of a worker from the results to use later.

### 4. Create a Job
- **Method**: `POST`
- **URL**: `/api/jobs`
- **Body**: 
```json
{
  "title": "Waiter for Event",
  "requiredSkill": "waiter",
  "location": "Lords Garden",
  "price": 4000
}
```

### 5. Get My Jobs
- **Method**: `GET`
- **URL**: `/api/jobs/user`
- **Note**: Copy the `id` (Job ID) to use in the Accept-Worker step.

### 6. Get Job Details
- **Method**: `GET`
- **URL**: `/api/jobs/{JOB_ID}`
- **Note**: Use this to see status, price, and assigned worker info.

### 7. Accept a Worker
- **Method**: **POST** (Not GET)
- **URL**: `/api/jobs/{JOB_ID}/accept-worker`
- **Example**: `/api/jobs/9a60a7f5-92c0-4fa3-94bd-1651af43c292/accept-worker`
- **Body**: `{"workerId": "PASTE_WORKER_ID_HERE"}`

---

## 👷 Worker App APIs (`role: WORKER`)

### 1. Login/Verify OTP
- Similar to Customer, but use `"role": "WORKER"`.

### 2. Browse Open Jobs
- **Method**: `GET`
- **URL**: `/api/jobs/open`

### 3. Apply for Job
- **Method**: `POST`
- **URL**: `/api/jobs/{JOB_ID}/apply`

### 4. Update Availability
- **Method**: `PATCH`
- **URL**: `/api/workers/{WORKER_ID}/availability`
- **Body**: `{"isAvailable": true}`

---

## 💳 Payment APIs (Customer Only)

### 1. Create Order
- **Method**: `POST`
- **URL**: `/api/payments/create-order`
- **Body**: `{"jobId": "{JOB_ID}", "amount": 4000}`

---
> [!IMPORTANT]
> Always replace `{JOB_ID}` or `{WORKER_ID}` with the actual long ID strings (UUIDs) from your previous API responses.

---

## 💬 Messaging APIs

### 1. Get My Conversations
- **Method**: `GET`
- **URL**: `/api/messages/conversations`
- **Note**: Returns a list of all chat sessions for the logged-in user.

### 2. Get Messages in Chat
- **Method**: `GET`
- **URL**: `/api/messages/{CHAT_ID}`

### 3. Send a Message
- **Method**: `POST`
- **URL**: `/api/messages/{CHAT_ID}`
- **Body**: `{"text": "Hello, I am at the location."}`
