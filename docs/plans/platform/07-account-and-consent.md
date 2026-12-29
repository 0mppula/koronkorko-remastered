# 07 Account page and consent

- Branch: `feature/account-and-consent` (from an up-to-date `epic/super-app`, PR into it) · Size: L
- Depends on: 03, 05 · Can run alongside: 06
- Status: done. The steps for the owner below are open

Points 17 to 19 of the [shared design](00-epic.md). Fitness 07 to 10 can't start before this.

## Goal

A signed-in user can see, download and delete their data, and is asked before the app stores
health-related values.

## Decisions

- **Consent only for health-related data** (default D9): heart rate zones, calories burned, later
  energy needs and the body profile (`body`), and the training log (`training`). Calculating never
  needs it.
- **Asked at the first save**, in its own window. Nothing is preselected, and "no" costs nothing
  except that save.
- **Older saves stay.** The question comes when such a calculation is next saved or changed.
- **An account with a running subscription can't be deleted here.** Otherwise the person keeps
  paying without an account. The database can't tell reliably when a subscription ends
  (`Subscription.endDate` is wrong after a renewal), so the check is `plan === 'premium'` or a
  `customerId`.
- **Download is JSON**, exactly as stored, also for records that no longer pass today's checks.
- **Sign-in looks the user up by id, not by email.** Today a deleted user stays signed in for up to
  30 days and can still save, and an account without an email address could be mixed up with another
  one.
- **All of this is free.**

## Scope

`/account`, the consent model and window, the API below, the `jwt` callback, the privacy page.

## Out of scope

- Changing name or email; they come from Google or GitHub.
- Anything in Stripe or the webhook.

## Data model

```prisma
enum ConsentKind {
  body
  training
}

model Consent {
  id          String      @id @default(auto()) @map("_id") @db.ObjectId
  userId      String      @db.ObjectId
  kind        ConsentKind
  textVersion Int
  locale      String
  grantedAt   DateTime    @default(now())
  withdrawnAt DateTime?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, kind])
}
```

**Always create records with `withdrawnAt: null`.** In MongoDB, Prisma's filter `withdrawnAt: null`
doesn't find records where the field is missing. `CONSENT_TEXT_VERSION` in `constants/consent.ts`
starts at 1 and goes up when the meaning of the text changes; an older version counts as no consent
for saving. It is still listed on the page and can be withdrawn. `consentKinds` in the same file has
only `body`: `training` can't be given before fitness/07 adds its question.

## API

All through `handleRequest` (04).

| Route                   | What it does                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `GET /api/account`      | name, email, plan, `canDelete`, number of saves, active consents with what each covers    |
| `GET /api/account/data` | the download                                                                              |
| `DELETE /api/account`   | body `{ "confirm": "DELETE" }`; 409 while a subscription is running                       |
| `POST /api/consents`    | `{ kind }`; stores version, language and time. An active consent is returned, not doubled |
| `DELETE /api/consents`  | `{ kind }`; sets `withdrawnAt` and deletes the covered data in one transaction            |

- **Save API:** an entry in the registry can have `consent: 'body'`. Set it for `heartRateZones` and
  `caloriesBurned`. Creating, and updating with `formData`, checks after zod and the limit, and
  answers 403 with `{ error, code: 'consentRequired', kind }`. Renaming, reading and deleting never
  need consent.
- **Download:** user with preferences and plan, sign-in service and user number there (without
  tokens), subscription, consents, and every saved record grouped by calculator. One record that
  Prisma can't read makes `findMany` fail for the whole list; fall back to `findRaw` for that
  collection. File name `koronkorko-data-<YYYY-MM-DD>.json`, `Cache-Control: no-store`.
- **Deletion:** in one `db.$transaction([…])`, first
  `db.subscription.deleteMany({ where: { userId } })`, then
  `db.user.delete({ where: { id: userId } })`. `Subscription` has no cascade, so deleting the user
  alone fails for anyone who ever paid. Then sign out and go to `/`.
- **`jwt` callback** (`app/actions/auth.ts`): look up
  `db.user.findUnique({ where: { id: token.sub ?? token.id } })`. When there is no user, **throw**.
  Don't return the token without an id. next-auth then clears the cookie and the session is empty.
  Tested with next-auth 4.24.15 on Next 16.5.3 and a real MongoDB: signing in for the first time,
  existing sessions, and a new sign-in after deletion all work.

## UI

**`/account`** (in the account menu, signed out: a line with a sign-in button), three `Card`s:

1. **Your data:** name, email, number of saves, "Download my data".
2. **Consent:** one line per active consent with "Withdraw". The warning says how many records will
   be deleted and offers the download first.
3. **Delete account:** while a subscription runs, an explanation and a link to the billing portal.
   Otherwise a window where the user types `DELETE`. The button stays disabled until the word is
   right.

**Consent window** (`components/Modals/ConsentModal.tsx`): opened by the 403 from saving. "Yes"
stores the consent and repeats the save with the same values. "No" or Escape closes it and the
window with the name; the form keeps its values. The loading overlay is off while it is open. The
window itself has the focus at first, so that Enter answers nothing. In other languages it says that
the English text applies if they differ (D8).

## Texts

New namespace `account`. The owner approves the English consent text before the merge (default D8).

- Title "Account"; "Your data"; "Download my data"; "Consent"; "Withdraw"; "Delete account"; "Delete
  my account".
- `deleteWarning`: "This deletes your account and everything you have saved. It can't be undone."
- `deleteConfirmLabel`: "Type DELETE to confirm"
- `deleteBlocked`: "You have a running subscription. Cancel it in the billing portal first. You can
  delete your account when the paid period has ended. If you want it deleted sooner, write to us."
- `withdrawWarning`: "This also deletes {count} saved records that need this consent." (one, several
  and none have a sentence each). Not "that we stored with this consent": saves from before the
  question are deleted too.
- `consent.body.title`: "Save health-related values?"
- `consent.body.text`: "This calculation contains values about your body, such as age, heart rate or
  weight. We store them only so that you can open them again, and nobody else sees them. You can
  withdraw this at any time under Account; the saved values are then deleted."
- `consent.accept`: "Yes, store them"; `consent.decline`: "No, don't save"
- `validation.consentRequired`: "Your consent is needed to save this."
- `consent.training.*` is added by fitness/07.

## Files to create or change

1. `prisma/schema.prisma`, `npx prisma generate`; `constants/consent.ts`.
2. `app/actions/auth.ts`, in a commit of its own.
3. `lib/calculations/registry.ts`, `lib/calculations/handlers.ts`, with tests.
4. `lib/account.ts` (reading and deleting), `lib/consent.ts`, `schemas/account.ts` and the routes,
   with tests (`lib/memoryDb.ts`: Prisma in memory).
5. `lib/queryFns/account.ts`; `hooks/useCalculationMutations.ts` (the 403).
6. `components/Modals/ConsentModal.tsx`, `hooks/useConsentModal.ts`, `app/account/page.tsx` and its
   parts.
7. `components/Nav/UserAccountNav.tsx`: the "Account" item.
8. `messages/<locale>/account.json`, `infoPrivacy.json` (consent, download, deletion).
9. `AGENTS.md`: the rule "a registry entry or profile type that holds health-related data sets
   `consent`".

## Test cases

- Save `heartRateZones` without consent: 403 with the code, nothing stored. With consent: 200. With
  an older text version, or after withdrawing: 403.
- Rename the same record without consent: 200.
- `crosswind`: never asks.
- Withdraw `body`: only the user's own heart rate zones and calories burned are deleted, nothing of
  another user.
- Delete with `plan: 'premium'`: 409. With `plan: 'free'` and a `customerId`: 409. With
  `confirm: 'delete'`: 400. Free without `customerId`: both deletions are in one transaction.
- **Every model with a `userId`** has a user relation with `onDelete: Cascade`, or is
  `Subscription`: a test over `Prisma.dmmf`, so that a future model can't be forgotten.
- Download: contains no `access_token`, `refresh_token` or `id_token`; a collection whose `findMany`
  throws still appears.
- The `jwt` callback is sign-in code, which `AGENTS.md` excludes from tests. This plan asks for one:
  an unknown user throws, a known one gets `id` and `plan`.
- A session that belongs to nobody gets 401 from `GET /api/auth`.

## Acceptance criteria

- Delete a test account in one browser while it is signed in in another: the second one is signed
  out at its next request and can't save.
- Signing in again after deletion gives a new, empty account.
- Declining the consent window leaves the form as it was.
- Everything works with the keyboard and at 320 px.

## Manual steps for the owner

- Approve the consent text before the merge. (The change of the `jwt` callback was approved on
  2026-12-29.)
- `npx prisma db push` for the index, when it suits you.
- On the preview, only if it doesn't use the production database: create a test account, save heart
  rate zones, download, withdraw, delete.

## Open questions

None. One-rep max and running pace are saved without consent (D9): a lifted weight or a run says
little about health on its own.
