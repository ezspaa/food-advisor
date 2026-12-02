# Dämdi - Food Advisor

F28JC Web Programming, CW1.2, CE-202 Group 4

Bazarbayeva Madina, Nurmanova Zamira, Sungatov Ilyas, Yernazarov Miras

Dämdi is our Food Advisor web application. People can find restaurants and dishes in Aktobe, Almaty and Astana, filter them and read reviews. "Dämdi" means "tasty" in Kazakh.

There are three roles:

- **Customer** - searches restaurants, writes reviews, saves favourites.
- **Restaurant owner** - manages their own restaurants, menus and replies to reviews.
- **Admin** - approves restaurants, manages users and removes bad reviews.

## How to run

You need **Node.js 22.9 or newer** and **MySQL 8**. MySQL must be running.

The easiest way:

```bash
npm run go
```

On the first run it asks for your MySQL password, saves it to `.env`, installs the packages, creates the database and opens the browser. On macOS you can also double-click `start.command`, on Windows `start.bat`.

Step by step:

```bash
npm install
cp .env.example .env     # then put your MySQL password in DB_PASSWORD
npm start                # creates the database on the first run
```

Open http://localhost:3000

Other commands:

| Command | What it does |
|---|---|
| `npm run db:setup` | Resets the database to the sample data |
| `npm test` | Runs the 42 API tests (the server must be running) |

**Database file:** `database/food_advisor_dump.sql` is a full MySQL dump with all tables and sample data. You can also load it by hand:

```bash
mysql -u root -p < database/food_advisor_dump.sql
```

## Demo accounts

The password for all accounts is `Password123`. The login page also has one-click buttons for them.

| Role | Email |
|---|---|
| Customer | `customer@foodadvisor.kz` |
| Restaurant owner | `owner@foodadvisor.kz` |
| Admin | `admin@foodadvisor.kz` |

## Technologies

HTML, CSS, JavaScript with jQuery, JSON, Node.js with Express, MySQL and Web Storage (localStorage and sessionStorage). Tests use Node's built-in test runner.

## Project structure

```
server.js            Express server: static pages and the /api routes
config.js            settings from .env
server/routes/       REST API, one file per area (auth, restaurants, owner, admin...)
server/middleware/   login check, role check, security headers, rate limit
server/utils/        validation, password hashing, shared SQL
database/            schema.sql, sample data (setup.js) and the MySQL dump
public/              HTML pages, style.css, jQuery scripts in public/js/
tests/               API tests
scripts/start.js     one-click launcher used by npm run go
```

## Functional requirements

| FR | Requirement | Page | API |
|---|---|---|---|
| FR1 | Register, log in, log out | register, login | `POST /api/auth/register`, `/login`, `/logout` |
| FR2 | Search and filter by cuisine, city, rating, price | home, restaurants | `GET /api/restaurants`, `/api/dishes` |
| FR3 | View restaurant details and dishes | restaurant | `GET /api/restaurants/:id` |
| FR4 | Write a rating and review | restaurant | `POST /api/restaurants/:id/reviews` |
| FR5 | Edit and delete own reviews | restaurant, profile | `PUT`, `DELETE /api/reviews/:id` |
| FR6 | View and update own profile | profile | `GET`, `PUT /api/me` |
| FR7 | Favourites and recent searches (Web Storage) | all pages | `/api/me/favorites` + localStorage |
| FR8 | Owner creates, edits, deletes own restaurant | owner | `/api/owner/restaurants` |
| FR9 | Owner adds, edits, deletes dishes | owner | `/api/owner/restaurants/:id/dishes`, `/api/owner/dishes/:id` |
| FR10 | Owner sees reviews and average rating | owner | `/api/owner/overview`, `/api/owner/reviews` |
| FR11 | Admin views, blocks, deletes users | admin | `/api/admin/users` |
| FR12 | Admin views, edits, approves, removes restaurants | admin | `/api/admin/restaurants` |
| FR13 | Admin hides or deletes bad reviews | admin | `/api/admin/reviews`, `/api/admin/reports` |

## Team contribution

| Member | Role | Contribution | Main files |
|---|---|---|---|
| Bazarbayeva Madina | Reporter | Planning and coordination, README, slides and demo video, Canvas submission | `README.md` |
| Nurmanova Zamira | Front-end | Front-end lead: reviewed and tested all pages, jQuery interactivity and responsive layout | `public/*.html`, `public/css/`, `public/js/` (core, home, explore, restaurant, compare, profile, auth, forms, theme) |
| Yernazarov Miras | Back-end | Back-end lead: reviewed and tested the server (routes, login, role checks, validation, security) | `server.js`, `config.js`, `server/routes/`, `server/middleware/`, `server/utils/` (validate, password, http-error), `public/js/owner.js`, `scripts/start.js` |
| Sungatov Ilyas | Database and QA | Database and QA lead: MySQL schema and sample data, ran the automated tests, bug checks | `database/`, `server/db.js`, `server/utils/` (sql, rules), `public/js/admin.js`, `tests/` |
