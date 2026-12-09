# Health Journal: CS205 Project Overview

Health Journal extends the course Mood Tracker into a personal journal for physical health and mood. A student can record a workout, log meals after training, see how much protein they recorded that day, and follow their progress toward a personal goal over time. Further expansion into more macro consumption could be further developed, but protein would be the biggest and easiest macro to count. 

## Starting Point

The course starter provided timestamped mood check-ins on a 1–5 scale, a chart of today's check-ins, seven-day mood averages, mood history, browser storage, and JSON file handling. It also supplied the React interface, Context state management, Vite setup, and Recharts components. The final project builds on that foundation with four physical trackers, longer-term analytics, daily goals, a SQLite backend, and automated tests. [Course starter repository](https://github.com/FYYFU/UCR-F26-CS205-Project-Base)

## Daily Logging

The interface organizes the journal into **Daily Log**, **Insights**, **Mood History**, and **Data**. Daily Log places the physical trackers alongside the original mood check-in. Selecting a date brings up that day's physical records for review, editing, or deletion. Users can backdate an entry and record several activities or meals on the same day.

| Addition | What a user records | How the app uses it |
| --- | --- | --- |
| Sleep | Hours slept, wake-up date, and optional notes | Adds sleep sessions for the selected wake-up date. |
| Water | Volume in milliliters and optional notes | Adds individual drinks to a daily total. |
| Exercise | Activity name and duration in minutes | Keeps each workout visible and sums daily exercise minutes. |
| Meals and protein | Meal name, energy in kcal, and optional grams of protein | Tracks food energy and protein separately. The daily log also displays total recorded protein. |

Protein illustrates how the features connect. A lunch with 25 g and a dinner with 35 g produce a 60 g daily total. With a 60 g goal, that day qualifies for the streak. Correcting dinner to 34 g changes the total to 59 g and recalculates eligibility. A meal with a blank protein field contributes no observation. An explicit 0 g counts as a recorded value.

## Dashboard, Goals, and Calendar

- **Statistics Dashboard.** Select Sleep, Water, Exercise, Meals, Protein, or Mood to graph that metric. Each card shows its average daily value and number of logged days in the selected period. Physical metrics use daily totals. Mood uses the mean of that day's check-ins.
- **Monthly and yearly trends.** The monthly chart displays one value per logged day. The yearly chart displays each month's average across logged days. For example, water totals of 500 and 900 mL on the only two recorded days in March produce a March bar of 700 mL. Days with missing water data do not lower that average.
- **Daily Goals & Streaks.** Users can set, change, or clear a goal for each of the five physical metrics. Meeting or exceeding the current target qualifies a day. While today is incomplete, yesterday's streak remains visible. A missing or below-target day ends the count.
- **Mood Calendar.** The selected month's calendar shows each day's average mood numerically and by color. Two check-ins of 2 and 5 display as 3.5, with the color for 4. A dash identifies days without a check-in.

All of these views derive their values from the same journal entries, so editing or deleting an entry updates the affected summaries.

## Backend, Persistence, and Backups

The project added a local Node.js API backed by SQLite. On startup, React loads the journal and its revision with `GET /api/journal`. Saving an entry or goal sends the updated journal and revision with `PUT /api/journal`. SQLite stores the mood entries, physical logs, and goals together. After a successful write, the UI receives the saved version and refreshes its calculations.

The database defaults to `data/journal.sqlite` and survives browser and server restarts. Git ignores the default data directory. The server binds to the loopback interface for single-user use on a trusted computer. The SQLite file and JSON exports contain readable health records, so anyone with file access can read them.

The **Data** screen extends the starter's import/export feature to the complete journal. Users can download a JSON backup, restore it from a file or pasted JSON, or clear the journal after confirmation. A starter-format import replaces mood history while preserving physical logs and goals. On first use of a fresh database, the app can also migrate existing starter mood records from the current browser. 

## Code Quality and Verification

The browser and API share validation rules for record types, dates, quantities, identifiers, and goal limits. The API checks the request size and uses bound SQL parameters. A revision check prevents two open tabs from silently overwriting each other's edits. If one tab saves first, the other receives a conflict message and can reload before retrying.

Run `npm test` to execute the eight automated tests. The browser and API tests start isolated servers with temporary databases.

| Coverage | Examples |
| --- | --- |
| Calculations and validation | Missing versus zero protein, daily totals, invalid records, and streaks across a year boundary. |
| SQLite API | Invalid and stale writes preserve the saved data, and a server restart recovers it. |
| Browser workflows | Creating, backdating, editing, and deleting entries. Dashboard and calendar updates. Goal changes, backup restoration, starter-data migration, and two-tab conflict recovery. |

The project also includes a separate account of AI-assisted development. [AI usage](AI_USAGE.md)
