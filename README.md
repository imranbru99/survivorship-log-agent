# After Clinic

After Clinic is a deep-plum and cream date book. Staff or the person stores a follow-up date a clinic already wrote, plus a symptom word. The desk uses quiet tables. A dark and light toggle sits in the header.

The `VISIT_NEAR` job files “Bring questions to that visit.” when that date is within 14 days of today. If the note contains fever or bleeding, it also files “Contact your oncology clinic or emergency services.” It does not add treatment steps, a prognosis, or a diagnosis.

The app uses the real current date when a job runs. The seed captures one fixed clock and sets the sample visits relative to that clock: 10 days ahead and 40 days ahead. The `visitEnabled` flag gates the job. When the flag is off, the job finishes without writing sentences, and the dates stay on the desk. Staff can use the office, but they cannot edit roles and they cannot delete users.

This is a date book, not oncology care.

Website: https://imrandev.bd

## Features

- **What it does.** Every feature is a date, a word, a sentence, or a permission. None of them is oncology care.
- **How it works.** Open the desk and enter the follow-up date exactly as the clinic card already shows it. Add a short card label so the row is easy to find.
- **Store the symptom word.** Type the word the person wants beside that date. The word is stored as text. The book does not turn it into a diagnosis.
- **Add a note if the card has one.** The note is optional. If it contains fever or bleeding, that fact matters only when the date is also within 14 days.
- **Mark the visit kept when the day has passed on your terms.** Kept closes open sentences on the next run. The row remains in the book as a record of the date you stored.
- **A date the clinic already wrote.** Staff or the person types the follow-up date from the card. The book keeps that date. It does not invent a new one.
- **A symptom word beside it.** The second field is a word the person wants stored, such as fever or fatigue. The word is a label on the row. It is not a diagnosis.
- **Near when the date is within 14 days.** VISIT_NEAR files “Bring questions to that visit.” when the follow-up sits within 14 days of today. A date 40 days ahead stays quiet.
- **Two words on the note file one more sentence.** If the note contains fever or bleeding, the same job also files “Contact your oncology clinic or emergency services.” It stops there.
- **visitEnabled is a switch, not a clinical rule.** Turn the flag off and VISIT_NEAR finishes without writing sentences. The dates remain on the cream cards and in the quiet tables.
- **Roles with a hard edge.** Administrators, staff, and the person each have a login. Staff cannot edit roles and cannot delete users.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, Prisma with SQLite at `prisma/dev.db`, bcryptjs passwords, and jose HS256 httpOnly JWT sessions. Middleware protects the desk, the office, and the personal page. Roles are ADMIN, STAFF, and USER.

## Run

```bash
npm install
npx prisma db push
npx prisma db seed
npm run build
npm run dev
```

`npm run jobs` processes pending `VISIT_NEAR` jobs from the command line. The office can enqueue and run the same queue with the admin button.

## Seeded logins

- admin@afterclinic.test / Admin12345!
- staff@afterclinic.test / Staff12345!
- user@afterclinic.test / User12345!

The seed writes one scheduled visit 10 days ahead whose note contains fever. Both sentences are filed for that visit. It writes one scheduled visit 40 days ahead whose note does not contain fever or bleeding. That visit has no near sentence.

## Desk habit

1. Enter the follow-up date the clinic already wrote.
2. Enter the symptom word the person asked to store.
3. Save. `VISIT_NEAR` files a sentence only when the date is within 14 days and `visitEnabled` is on.
4. If the note contains fever or bleeding, the same run files the contact sentence.
5. Mark the row kept when that date is finished.

## Disclaimer

After Clinic is a date book, not oncology care. It stores a follow-up date a clinic already wrote and a symptom word. It does not give treatment steps, a prognosis, or a diagnosis.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
