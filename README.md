# Odia Utsav Companion

Build a mobile-first web app for Odia pujas and festivals that people can add to their phone's home screen. It's for young Odia people (millennials and Gen Z, in India and abroad) who grew up with these festivals but never learned the why or the how, and for their parents, who want reminders. Choose a name that fits.

FEEL
Calm and devotional: unhurried, warm and reverent, but clean and modern, never cluttered or kitschy. Smooth transitions, fast, thumb-friendly, with dark mode. Rooted in Odia culture (Lord Jagannath, jhoti chita, the Odia script). Use the attached Jagannath image for the app icon and splash screen; focus on the eyes. Beyond that, you have full creative freedom on layout and visuals.

FEATURES
1. Home: a countdown to the next festival, then the upcoming festivals grouped by month. Search works in English and Odia script.
2. Festival page:
   - Name in English and Odia script, with the date and day
   - A simple explanation of what the festival is and why it's celebrated, written in warm language
   - How it's typically observed, step by step, in an Odia household
   - What you need: a tickable checklist
   - Food ideas: the Odia dishes and pithas for that day
   - A "Puja songs" button that opens YouTube search results for "<festival name> odia bhajan"
   - A gentle note that every family does it a little differently
3. Festivals that span several days: show them as one event with a start and an end (Panchak, Manabasa Gurubara on each Thursday between its start and end dates, Khudurukuni Osha, Raja's three days).
4. Reminders: one link to subscribe to all festivals in the phone's calendar (alerts the evening before and that morning), plus "Add to calendar" on each festival.
5. Share on WhatsApp: a beautiful card for each festival (name, date, one-line meaning) that opens WhatsApp ready to send.
6. India / abroad toggle (some dates fall a day earlier in US time zones). - Hide the India/abroad toggle until at least one festival has an abroad date.
7. Streaks and badges: users tap "I observed this" on a festival, and gentle badges mark milestones (e.g. a full Manabasa month, every festival in a season). Keep it soft and devotional, not gamified.
8. A simple admin screen (Supabase) where I can add and edit dates and festival content.

DATES — use ONLY these (from a family elder's panji; they are the source of truth). Don't take dates from any website.

Upcoming:
21 Nov 2026 Sat – Panchak begins
23 Nov 2026 Mon – Bada Osha
24 Nov 2026 Tue – Kartika Purnima
25 Nov 2026 Wed – Chhadakhai
01 Dec 2026 Tue – Prathamastami
03 Dec 2026 Thu – Manabasa Gurubara begins (every Thursday until 24 Dec)
24 Dec 2026 Thu – Manabasa Gurubara ends
14 Jan 2027 Thu – Makar Sankranti
18 Jan 2027 Mon – Samba Dasami
11 Feb 2027 Thu – Saraswati Puja
06 Mar 2027 Sat – Maha Shivaratri
22 Mar 2027 Mon – Dola Purnima
23 Mar 2027 Tue – Holi

Earlier in 2026 (these recur every year; after March 2027 show "Date coming soon" until I add the 2027 dates — never guess a date):
14 Apr – Maha Vishuba Sankranti (Pana Sankranti)
16 May – Savitri Amabasya
14 Jun – Pahili Raja
15 Jun – Raja Sankranti
16 Jun – Basi Raja
29 Jun – Debasnana Purnima
16 Jul – Ratha Yatra
24 Jul – Bahuda Yatra
12 Aug – Chitalagi Amabasya
27 Aug – Baladev Janma, Rakshya Bandhan
30 Aug – Khudurukuni (Bhalukuni) Osha begins (ends 20 Sep)
04 Sep – Janmashtami
10 Sep – Satapuri Amabasya
14 Sep – Ganesh Puja
15 Sep – Nuakhai
17 Sep – Vishwakarma Puja
03 Oct – Dwitiya Osha
10 Oct – Mahalaya
19 Oct – Maha Ashtami
21 Oct – Dasahara
25 Oct – Kumar Purnima, Lakshmi Puja
07 Nov – Dhanteras
08 Nov – Diwali, Kali Puja

Before building, suggest 3–5 extra features that would make this feel special for young Odia users, and describe your visual direction. Then build it.

1. Dates come ONLY from my brief. Explanations, steps, checklists, food ideas and Odia spellings may be written by you, but add a "reviewed by family" flag to each festival in admin; unreviewed content shows a subtle "draft" label.
2. Subscribed calendar feeds often lose their alerts on Google Calendar and iOS. After someone subscribes, show a short note telling them to set a default alert for this calendar. Per-festival calendar files should keep their own alerts.
3. For festivals whose 2026 date has passed, show "2027 date coming soon" in the list, with last year's date only on the festival page. Don't list them as past events.
4. Admin email: zcahksh@ucl.ac.uk

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/330e5d9a-4d97-4819-aeac-7a4fdd06a3cc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
