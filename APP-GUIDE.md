# Health journal user guide

## Where your data lives

When you save an entry or goal, the local Node.js server writes it to SQLite. With the default setup, the file is `data/journal.sqlite` inside the project folder. Saved entries survive refreshing the page, closing the browser, stopping Vite, restarting Windows, and reinstalling npm dependencies. Run the app from the same project folder to reopen that journal. An unfinished form is temporary.

Both `npm run dev` and `npm run preview` serve the API. Preview requires a build first. A different browser pointed at the same running server sees the same journal after loading it. There are no separate user accounts. Clearing browser storage leaves saved SQLite records intact. On first use of a database at revision zero, the app checks the browser's old starter-app storage for moods and migrates them if present.

Git ignores the default data folder. A fresh clone on another machine starts with its own database. To move your journal, use **Data → Download JSON backup**, keep the downloaded file somewhere you control, and import it on the other machine. The backup contains readable health records. If an existing journal appears empty, check the project directory and the server's `JOURNAL_DATA_DIR` setting before importing anything.

## Daily log and mood history

Select a **Log date** and tracker, enter the fields, and choose **Save entry**. The date defaults to today. **Entries for this day** lists physical entries across all four trackers for the chosen date. Edit corrects an existing record. Delete asks for confirmation. Each new save creates its own entry, even for the same tracker and day.

| Tracker | What to enter | What Insights measures |
| --- | --- | --- |
| Sleep | Hours slept on the date you woke up, with optional notes | Sum of hours logged that day, including separate sleep sessions |
| Water | Volume in mL, with optional notes | Sum of all drinks logged that day |
| Exercise | Activity name and duration in minutes | Sum of workout minutes that day |
| Meals | Meal or food name, energy in kcal, and optional protein in grams | Sum of kcal that day. The Protein card and graph use the sum of recorded grams per day. A blank protein field contributes no observation. An explicit 0 g counts as a logged day. The daily log shows the recorded total for the selected date. |

The forms accept fractional amounts starting at 0.01. Per-entry maxima are 24 hours, 20,000 mL, 1,440 minutes, and 20,000 kcal respectively. Notes and names allow 160 characters. Optional protein accepts 0–1,000 g. These are software input limits. Multiple valid entries can sum to more than an individual entry's limit.

**Mood** has its own form. Select 1–5, then **Save how I feel**. Each check-in uses the current date and time, independently of the physical log date. Today's Mood plots individual scores by time. Last 7 Days shows each day's average, with zero-height bars for days without check-ins. Mood history groups individual records by their saved dates and lets you delete a mistaken check-in. To correct a mood through the UI, delete it and record a new one at the current time.

## Reading Insights

| Control or display | How to interpret it |
| --- | --- |
| Statistics cards | Each card averages daily values over days with entries for that metric in the selected period. A day with ten entries counts once. Select a card to graph that metric. |
| Month chart | Each bar represents one day's total for physical trackers or one day's mean mood. An unlogged day contributes no value. |
| Year chart | The calendar month determines the year. Each bar is the average daily value over logged days in that month. The yearly card averages individual logged days across the year, so months with more logged days carry more weight. |
| Daily goals | Set an individual threshold for sleep hours, water mL, exercise minutes, meal kcal, or protein grams. Save an empty target to remove it. Progress always refers to today, even when viewing an earlier chart. |
| Streaks | Reaching or exceeding the target counts. If today is incomplete, counting starts yesterday. It stops at the first missing or below-target day. Editing past entries or changing the current target recalculates the streak. |
| Mood calendar | Always displays the selected month, including in Year view. Each cell shows the daily average to at most two decimals. Color follows the nearest whole mood score. A dash means no check-in. Insights groups moods by the timestamp in the viewing browser's local time zone. |

## Saving, backups, and recovery

1. The React data provider loads the journal and its revision with `GET /api/journal`. The journal contains `moodEntries`, physical `logs`, and `goals`.
2. Each change sends the complete journal and its last known revision with `PUT /api/journal`. The client and server validate records. The server limits the request body to 4,000,000 bytes.
3. SQLite holds one journal row with a JSON body and a revision number. A successful update increments the revision. The UI adopts the saved response and recalculates its charts. If another tab saved first, the stale tab gets a conflict message. Choose **Reload journal**, review the latest data, and reapply your change.
4. **Data → Download JSON backup** exports the current journal. To restore it, select a file or paste JSON, choose **Import backup**, and confirm. A full backup replaces moods, logs, and goals. A starter-format backup containing only `moodEntries` replaces mood history and preserves physical entries and goals. **Clear journal** empties all three collections after confirmation.

## Repeatable verification checklist

Use a disposable journal for these checks, especially import and clear. In a **new PowerShell window**, open the project folder and run the following. This creates a fresh database path for that shell. Open the exact URL this server prints in a private browser window to avoid migrating old starter data. Keep this shell open for the restart check.

```powershell
$env:JOURNAL_DATA_DIR = Join-Path $env:TEMP ("cs205-check-" + [guid]::NewGuid())
npm run dev -- --port 5189
```

| Check | Action | Expected result |
| --- | --- | --- |
| Four physical trackers | Today, log 7.5 h sleep, two drinks of 250 and 500 mL, a 30-minute walk, and lunch with 600 kcal and 25 g protein. | Five entries appear for today. Insights shows 7.5 h, 750 mL, 30 min, and 600 kcal, each over one logged day. Lunch and the Protein card both show 25 g. Select Protein to graph the recorded grams. Set a 25 g protein goal and check that today qualifies for the streak. |
| Validation and corrections | Try saving 25 h sleep. Then edit the 250 mL drink to 300 mL, check Insights, and change it back. | The invalid sleep entry is blocked. Water moves to 800 mL and back to 750 mL. |
| Mood | Record scores of 2 and 5 today. | Mood history shows two entries. Today's chart has two points. The weekly chart and calendar show 3.5 for today, and the calendar uses the color for 4. |
| Month and year calculations | On two different dates in the same earlier month, log 200 and 400 mL. Pick that month in Insights and select Water. Switch to Year. | The monthly view shows bars of 200 and 400 and a card of 300 mL over two days. In Year, that earlier month's bar is 300 mL. |
| Goal boundary and streak | Set today's water goal to 750 mL. Log 750 mL yesterday, leaving the day before below target. Raise the goal to 751 mL. | At 750 the streak is two days. At 751 it is zero. Clearing the target shows “No goal set.” |
| Persistence | Save a goal, refresh, then stop this test server with Ctrl+C. Run the same npm command in the same shell and reopen its URL. | The entries, goal, and calculated values match their pre-restart state. |
| Two open tabs | Open two tabs on this test server. Save a drink in tab A. Without refreshing, try saving another drink in B. | B reports a conflict. After reloading B, A's drink is present and you can retry B's entry. |
| Backup and restore | Download the full backup. In the test journal, clear it, then select and import the downloaded file. Next import the repo's `example-data.json`. | Clearing removes entries and goals. The full backup restores them. The starter example replaces only mood history. |
| Invalid import and deletion | Paste invalid JSON and try importing. Then delete a test physical entry and reload. | The import shows an error and leaves the journal intact. The deleted entry stays deleted. |

After testing, stop the test server with Ctrl+C and close that PowerShell window. Starting the app from your usual shell with the default settings opens your regular journal.

## Code map

The [physical entry form](src/modules/PhysicalLog.jsx) and [mood tracker](src/modules/MoodTracker.jsx) handle logging. The [Insights view](src/modules/Insights.jsx) uses the [journal calculations and validation](src/utils/journal.js). The [React data provider](src/context/HealthDataContext.jsx) coordinates reads and saves with the [SQLite API](journal-api.js). The [backup screen](src/components/FileManager.jsx) implements import, export, and clearing.
