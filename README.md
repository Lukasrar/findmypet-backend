# FindMyPet API

Backend API built with NestJS for user registration and lost or found pet management.

## Technologies

- NestJS 12
- MongoDB with Mongoose
- Passport JWT
- class-validator and class-transformer
- bcrypt
- Vitest

## Requirements

- Node.js
- npm
- MongoDB

## Configuration

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Configure the variables:

```env
MONGODB_URI=mongodb://localhost:27017/findmypet
JWT_SECRET=a-strong-secret-key
PORT=3000
```

`PORT` is optional and defaults to `3000`.

Install dependencies and run the application:

```bash
npm install
npm run start:dev
```

The API will be available at `http://localhost:3000`.

## Conventions

- Request bodies must use `application/json`.
- Fields that are not recognized by a DTO are rejected.
- Invalid fields, formats, or sizes return `400 Bad Request`.
- Protected routes require a JWT in the header:

```http
Authorization: Bearer <accessToken>
```

- Access tokens expire after 15 minutes.
- Refresh tokens expire after 30 days.
- Resources owned by another user cannot be queried, updated, or archived.
- Pagination is not implemented.

## Endpoints

### Application

#### `GET /`

Checks whether the API is running.

**Response `200 OK`**

```text
Hello World!
```

---

### Authentication

Base path: `/auth`

#### `POST /auth/signup`

Registers a user.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `name` | string | Yes | 2 to 100 characters |
| `username` | string | Yes | 3 to 50 characters; accepts letters, numbers, `.`, `_`, and `-` |
| `email` | string | Yes | Valid email, maximum 50 characters |
| `password` | string | Yes | 8 to 72 characters |
| `phoneNumber` | string | Yes | International format, for example `+5511999999999` |
| `city` | string | Yes | Maximum 50 characters |
| `zipCode` | string | Yes | Format `12345-678` or `12345678` |
| `language` | string | No | `pt` or `en`; defaults to `en` |

```json
{
  "name": "Maria Silva",
  "username": "maria.silva",
  "email": "maria@example.com",
  "password": "secure-password",
  "phoneNumber": "+5511999999999",
  "city": "Sao Paulo",
  "zipCode": "01234-567",
  "language": "pt"
}
```

**Response `201 Created`**

Returns the registered user without the `password` field.

```json
{
  "_id": "64f1234567890abcdef12345",
  "name": "Maria Silva",
  "username": "maria.silva",
  "email": "maria@example.com",
  "phoneNumber": "+5511999999999",
  "city": "Sao Paulo",
  "zipCode": "01234-567",
  "language": "pt",
  "createdAt": "2026-12-15T21:56:31.000Z",
  "updatedAt": "2026-12-15T21:56:31.000Z"
}
```

**Errors**

- `400 Bad Request`: invalid data.
- `409 Conflict`: email or username already exists.

#### `POST /auth/signin`

Authenticates a user and generates a JWT.

**Request body**

```json
{
  "email": "maria@example.com",
  "password": "secure-password"
}
```

| Field | Type | Required |
|---|---|---:|
| `email` | string | Yes |
| `password` | string | Yes |

**Response `201 Created`**

```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<refresh-jwt>",
  "data": {
    "_id": "64f1234567890abcdef12345",
    "name": "Maria Silva",
    "username": "maria.silva",
    "email": "maria@example.com",
    "phoneNumber": "+5511999999999",
    "city": "Sao Paulo",
    "zipCode": "01234-567",
    "language": "pt",
    "createdAt": "2026-12-15T21:56:31.000Z",
    "updatedAt": "2026-12-15T21:56:31.000Z"
  }
}
```

**Errors**

- `400 Bad Request`: invalid body.
- `401 Unauthorized`: incorrect email or password.

#### `POST /auth/refresh`

Generates a new access token from a valid refresh token.

**Request body**

| Field | Type | Required |
|---|---|---:|
| `refreshToken` | string | Yes |

```json
{
  "refreshToken": "<refresh-jwt>"
}
```

**Response `200 OK`**

```json
{
  "accessToken": "<new-jwt>"
}
```

**Errors**

- `400 Bad Request`: invalid body.
- `401 Unauthorized`: missing, invalid, expired, or non-refresh token.

#### `GET /auth/whoami`

Returns the user data stored in the JWT.

**Authentication**

```http
Authorization: Bearer <accessToken>
```

**Response `200 OK`**

```json
{
  "userId": "64f1234567890abcdef12345",
  "username": "maria.silva"
}
```

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.

#### `POST /auth/forgot-password`

Resets a password when the recovery data matches a user.

This route accepts a maximum of 5 requests per 15 minutes.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `username` | string | Yes | Username |
| `email` | string | Yes | Valid email |
| `zipCode` | string | Yes | ZIP code with or without a hyphen |
| `password` | string | Yes | 8 to 72 characters |

```json
{
  "username": "maria.silva",
  "email": "maria@example.com",
  "zipCode": "01234-567",
  "password": "new-secure-password"
}
```

**Response `204 No Content`**

No response body.

**Errors**

- `400 Bad Request`: invalid data.
- `401 Unauthorized`: recovery data does not match a user.
- `429 Too Many Requests`: request limit exceeded.

---

### Pets

Base path: `/pets`

All routes in this section require JWT authentication.

#### Pet model

| Field | Type | Required | Validation |
|---|---|---:|---|
| `name` | string | Yes on create | 3 to 50 characters |
| `species` | string | Yes on create | `dog` or `cat` |
| `breed` | string | No | Text |
| `sex` | string | Yes on create | `M` or `F` |
| `yearsOld` | number | No | 0 to 25 |
| `size` | string | No | `S`, `M`, `L`, or `XL` |
| `color` | string | Yes on create | 3 to 50 characters |
| `description` | string | No | Maximum 500 characters |
| `reward` | number | No | 0 to 10000 |

The `owner` field contains the owner user's identifier.
The `archivedAt` field indicates when the pet was archived.

#### `POST /pets`

Creates a pet owned by the authenticated user.

**Request body**

```json
{
  "name": "Thor",
  "species": "dog",
  "breed": "Mixed breed",
  "sex": "M",
  "yearsOld": 3,
  "size": "M",
  "color": "Caramel",
  "description": "Wearing a blue collar.",
  "reward": 500
}
```

**Response `201 Created`**

Returns the created pet, including `_id`, `owner`, `createdAt`, and `updatedAt`.

**Errors**

- `400 Bad Request`: invalid data.
- `401 Unauthorized`: missing, invalid, or expired token.

#### `GET /pets`

Lists pets owned by the authenticated user.

By default, it returns only non-archived pets.

**Query parameters**

| Parameter | Values | Behavior |
|---|---|---|
| `archived` | `true` | Returns only archived pets |
| `archived` | any other value or omitted | Returns only non-archived pets |

Examples:

```http
GET /pets
GET /pets?archived=true
```

**Response `200 OK`**

Items are sorted by `createdAt` in descending order.

```json
[
  {
    "_id": "64f9876543210fedcba98765",
    "name": "Thor",
    "species": "dog",
    "breed": "Mixed breed",
    "sex": "M",
    "yearsOld": 3,
    "size": "M",
    "color": "Caramel",
    "description": "Wearing a blue collar.",
    "reward": 500,
    "owner": "64f1234567890abcdef12345",
    "createdAt": "2026-12-15T21:56:31.000Z",
    "updatedAt": "2026-12-15T21:56:31.000Z"
  }
]
```

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.

#### `GET /pets/:id`

Gets a pet by ID, restricted to pets owned by the authenticated user.

**Response `200 OK`**

Returns the pet document.

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid ID or pet not found or owned by another user.

#### `PATCH /pets/:id`

Partially updates a pet owned by the authenticated user.

All create fields are optional on this route and remain subject to the same validation rules.

**Request body**

```json
{
  "description": "Last seen near the park.",
  "reward": 750
}
```

**Response `200 OK`**

Returns the updated pet.

**Errors**

- `400 Bad Request`: invalid data.
- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid ID or pet not found or owned by another user.

#### `DELETE /pets/:id`

Archives a pet instead of removing it from the database.

The operation sets `archivedAt` to the current date.

**Response `204 No Content`**

No response body.

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid ID or pet not found or owned by another user.

#### `POST /pets/:id/photo`

Uploads or replaces the photo for a pet owned by the authenticated user.

**Request**

- Content type: `multipart/form-data`
- Form field: `photo`
- Maximum file size: 5 MB
- Allowed formats: JPEG and PNG

The uploaded photo is resized to fit within 1024 x 1024 pixels.

**Response `201 Created`**

Returns the updated pet document, including the new `photoId`.

**Errors**

- `400 Bad Request`: missing file or invalid JPEG/PNG format.
- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: pet not found or owned by another user.

#### `POST /pets/:id/qr/revoke`

Generates a new public token for a pet owned by the authenticated user.
The previous public token stops working after this operation.

**Response `200 OK`**

```json
{
  "publicToken": "<new-public-token>"
}
```

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: pet not found or owned by another user.

#### `POST /pets/:id/mark-lost`

Marks a pet owned by the authenticated user as lost.
If the pet is not already marked as lost, `lostSince` is set to the current date.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `lastSeenLocation` | string | No | Maximum 200 characters |
| `lastSeenAt` | string | No | Valid ISO date string |

```json
{
  "lastSeenLocation": "Near Central Park",
  "lastSeenAt": "2026-12-15T18:30:00.000Z"
}
```

**Response `200 OK`**

Returns the updated pet document.

**Errors**

- `400 Bad Request`: invalid body.
- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: pet not found or owned by another user.

#### `POST /pets/:id/unmark-lost`

Clears the lost status and last-seen information for a pet owned by the authenticated user.

**Response `200 OK`**

Returns the updated pet document.

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: pet not found or owned by another user.

#### `GET /pets/:id/scans`

Lists QR scan registrations associated with a pet owned by the authenticated user.

The result contains at most 50 entries, sorted by `createdAt` in descending order.

**Response `200 OK`**

```json
[
  {
    "_id": "64fa1234567890abcdef12345",
    "pet": "64f9876543210fedcba98765",
    "latitude": -23.55052,
    "longitude": -46.633308,
    "createdAt": "2026-12-15T21:56:31.000Z",
    "updatedAt": "2026-12-15T21:56:31.000Z"
  }
]
```

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid pet ID or pet not found or owned by another user.

---

### Public Pet Information

These routes do not require JWT authentication.

#### `GET /public/pets/:code`

Gets the public profile associated with a pet's public token.
Only non-archived pets are returned.

**Response `200 OK`**

```json
{
  "name": "Thor",
  "species": "dog",
  "breed": "Mixed breed",
  "sex": "M",
  "color": "Caramel",
  "description": "Wearing a blue collar.",
  "reward": 500,
  "photoId": "64f9876543210fedcba98765",
  "lostSince": "2026-12-15T21:56:31.000Z",
  "lastSeenLocation": "Near Central Park",
  "lastSeenAt": "2026-12-15T18:30:00.000Z",
  "owner": {
    "name": "Maria Silva",
    "city": "Sao Paulo",
    "phoneNumber": "+5511999999999"
  }
}
```

**Errors**

- `404 Not Found`: invalid token or archived pet.

#### `GET /public/lost-pets`

Lists non-archived pets that are marked as lost.
The list is sorted by `lostSince` in descending order.

**Response `200 OK`**

```json
[
  {
    "name": "Thor",
    "species": "dog",
    "photoId": "64f9876543210fedcba98765",
    "city": "Sao Paulo",
    "lostSince": "2026-12-15T21:56:31.000Z",
    "lastSeenLocation": "Near Central Park",
    "lastSeenAt": "2026-12-15T18:30:00.000Z",
    "reward": 500,
    "owner": {
      "name": "Maria Silva",
      "phoneNumber": "+5511999999999"
    }
  }
]
```

#### `POST /public/pets/:code/qr-scan`

Registers a scan of the public QR code associated with a pet.

This route is public and does not require JWT authentication.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `latitude` | number | No | Number |
| `longitude` | number | No | Number |

```json
{
  "latitude": -23.55052,
  "longitude": -46.633308
}
```

**Response `204 No Content`**

No response body.

**Errors**

- `400 Bad Request`: invalid body.
- `404 Not Found`: invalid public token or archived pet.

---

### Photos

#### `GET /photos/:photoId`

Returns the stored photo identified by `photoId`.

This route is public and does not require JWT authentication.

**Response `200 OK`**

The response body contains the binary image data. The `Content-Type` header is `image/jpeg` or `image/png`, depending on the stored file.

**Errors**

- `404 Not Found`: invalid or unknown photo ID.

---

### Users

Base path: `/users`

All routes in this section require JWT authentication.

#### `GET /users/my-data`

Returns the authenticated user's profile without the `password` field.

**Authentication**

```http
Authorization: Bearer <accessToken>
```

**Response `200 OK`**

```json
{
  "_id": "64f1234567890abcdef12345",
  "name": "Maria Silva",
  "username": "maria.silva",
  "email": "maria@example.com",
  "phoneNumber": "+5511999999999",
  "city": "Sao Paulo",
  "zipCode": "01234-567",
  "language": "pt",
  "createdAt": "2026-12-15T21:56:31.000Z",
  "updatedAt": "2026-12-15T21:56:31.000Z"
}
```

**Errors**

- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid user ID or the authenticated user was not found.

#### `PATCH /users/my-data`

Partially updates the authenticated user's profile.

All fields are optional. The `username` field cannot be changed through this route.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `name` | string | No | 2 to 100 characters |
| `email` | string | No | Valid email, maximum 50 characters |
| `phoneNumber` | string | No | International format, for example `+5511999999999` |
| `city` | string | No | Maximum 50 characters |
| `zipCode` | string | No | Format `12345-678` or `12345678` |
| `language` | string | No | `pt` or `en` |

```json
{
  "name": "Maria Santos",
  "city": "Rio de Janeiro",
  "phoneNumber": "+5521999999999"
}
```

**Response `200 OK`**

Returns the updated user document.

**Errors**

- `400 Bad Request`: invalid data.
- `401 Unauthorized`: missing, invalid, or expired token.
- `404 Not Found`: invalid user ID or the authenticated user was not found.
- `409 Conflict`: email is already in use.

#### `PATCH /users/my-data/password`

Changes the authenticated user's password after validating the current password.

**Request body**

| Field | Type | Required | Validation |
|---|---|---:|---|
| `currentPassword` | string | Yes | 8 to 72 characters |
| `newPassword` | string | Yes | 8 to 72 characters |

```json
{
  "currentPassword": "secure-password",
  "newPassword": "new-secure-password"
}
```

**Response `204 No Content`**

No response body.

**Errors**

- `400 Bad Request`: invalid data.
- `401 Unauthorized`: missing, invalid, or expired token, or the current password is incorrect.
- `404 Not Found`: invalid user ID or the authenticated user was not found.

---

## Running Tests

```bash
npm test
npm run test:e2e
npm run test:cov
```

## Build and Production

```bash
npm run build
npm run start:prod
```
