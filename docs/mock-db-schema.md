# Mock DB Schema

This project currently uses an in-memory mock database in `models/db.js`.
Data is lost when the server restarts. Move these models to PostgreSQL,
MongoDB or another real database before production.

## Users

| Field | Type | Notes |
| --- | --- | --- |
| id | integer | Primary key |
| username | string | Unique |
| email | string | Unique, lowercase |
| passwordHash | string | bcrypt hash |
| role | enum | `admin` or `user` |
| isActive | boolean | Used by auth guard |
| createdAt | datetime | ISO string |
| updatedAt | datetime | nullable |
| lastLoginAt | datetime | nullable |

## Refresh Tokens

| Field | Type | Notes |
| --- | --- | --- |
| jti | uuid | JWT ID, primary key |
| tokenHash | string | SHA-256 hash of raw refresh token |
| userId | integer | References users.id |
| familyId | uuid | Session family for reuse detection |
| expiresAt | datetime | Long-lived refresh expiry |
| revokedAt | datetime | nullable |
| revokeReason | string | `rotated`, `logout`, `reuse_detected`, etc. |
| replacedByTokenId | uuid | nullable next token jti |
| reuseDetectedAt | datetime | nullable |
| userAgent | string | Device context |
| ip | string | Request IP |
| createdAt | datetime | ISO string |

## Production SQL Draft

```sql
create type user_role as enum ('admin', 'user');

create table users (
  id bigserial primary key,
  username varchar(32) not null unique,
  email varchar(255) not null unique,
  password_hash text not null,
  role user_role not null default 'user',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  last_login_at timestamptz
);

create table refresh_tokens (
  jti uuid primary key,
  token_hash char(64) not null unique,
  user_id bigint not null references users(id) on delete cascade,
  family_id uuid not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoke_reason text,
  replaced_by_token_id uuid,
  reuse_detected_at timestamptz,
  user_agent text,
  ip inet,
  created_at timestamptz not null default now()
);

create index refresh_tokens_user_id_idx on refresh_tokens(user_id);
create index refresh_tokens_family_id_idx on refresh_tokens(family_id);
create index refresh_tokens_expires_at_idx on refresh_tokens(expires_at);
```
