Baby Diary — WeChat Mini Program
A lightweight, local-first baby daily-care tracker built with the native WeChat Mini Program framework. It helps parents log a baby's everyday routine — feeding, sleep, temperature, baths and more — in one tap, and see the day (or week) at a glance.
No backend, no cloud, no account. All data is stored in the Mini Program's local storage on the device, so the app works fully offline and nothing ever leaves the phone.
Features
One-tap quick logging from the home screen: breastfeeding (side + duration) and formula feeding (volume), solid food, sleep, body temperature, baths, diaper changes, water intake and nutritional supplements — each with its own validated entry form
Sleep timer that keeps running after you leave the page, with a manual start/end time mode as an alternative
Home dashboard — today's totals (milk intake, total sleep, latest temperature with a fever flag at ≥ 37.3 °C, time since the last feed), plus a reverse-chronological timeline of everything logged today; tap any entry to edit it
Records — browse history grouped by day, filter by day / week / month / custom date range and by record type
Statistics — today, 7-day, 30-day and custom ranges with charts for milk and sleep trends and a temperature curve, plus period-over-period comparisons (vs. yesterday / previous period)
Baby profile — name, birth date and photo, kept on device
Backup & restore — export all records as JSON, import them back, or clear local data from the settings page
Tech Stack
Native WeChat Mini Program (WXML / WXSS / JavaScript)
Vant Weapp component library
AntV F2 for the statistics charts, @lspriv/wx-calendar for date-range picking
Local persistence via wx.setStorageSync — three keys: baby_records, baby_profile, baby_active_sleep
Design
Built for tired parents: the most frequent actions sit on the first screen, every entry flow follows the same card-based layout, and each record type has its own accent color (pink / orange / purple / blue / green) so the timeline is scannable at a glance. 78 custom icons are included under assets/icons/.
Getting Started
Open WeChat DevTools and choose Import Project
Select the baby-diary-miniprogram folder in this repository
Use your own Mini Program AppID, or a test AppID / tourist mode
Compile and run — no server setup needed
Project Structure
baby-diary-miniprogram/
├── pages/
│   ├── home/              # dashboard: today's summary + timeline
│   ├── entry/             # shared entry form (feeding, water, diaper, bath, supplements)
│   ├── solid-entry/       # solid food entry
│   ├── sleep-entry/       # sleep timer + manual entry
│   ├── temperature-entry/ # temperature entry
│   ├── bath-entry/        # bath entry
│   ├── poop-entry/        # diaper / stool entry
│   ├── records/           # history list with filters
│   ├── stats/             # charts and period comparisons
│   ├── settings/          # profile, backup, data management
│   ├── profile-edit/      # baby profile editor
│   ├── backup/            # JSON export / import
│   └── about/             # about page
├── utils/                 # storage layer and shared constants
└── assets/icons/          # 78 custom icons
License
MIT
