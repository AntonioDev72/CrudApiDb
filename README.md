# CRUD API — Users & Todos

This is an API project (a "hub" that stores and returns data) with two
resources: **users** and **tasks** (`todos`). Each user can have several
tasks. This README explains the concepts, project structure, and setup
steps in detail, from local development through deployment.

---

## 1. Basic concepts (read this before anything else)

- **API** (Application Programming Interface): a program that stays
  running all the time, waiting for "requests" and sending back
  responses. In this project, the API stores data about users and tasks.
- **CRUD**: the 4 basic operations any data system needs —
  **C**reate, **R**ead, **U**pdate, **D**elete. Our API does this for
  `users` and `todos`.
- **Server**: the program that "listens" for requests on a port (a
  number, like `3000`) on your machine or on the internet.
- **Route (endpoint)**: a specific address of the API, like
  `/api/users`. Each route combined with an "HTTP method" (GET, POST,
  PUT, DELETE) does something different.
- **JSON**: the text format the API uses to send and receive data. It
  looks like this: `{"name": "Ana", "email": "ana@example.com"}`.
- **Database (MySQL)**: where the data is actually stored, organized
  into **tables** (similar to spreadsheets: rows and columns).
- **Environment variables**: settings (like the database password) that
  live OUTSIDE the code, in a `.env` file, so secrets aren't exposed
  publicly.
- **`npm` / `Node.js`**: Node.js is the program that runs JavaScript
  code outside the browser. `npm` is its package manager — it downloads
  ready-made libraries (like Express) so you don't reinvent the wheel.
- **Express**: a library (a "toolkit") for Node.js that makes it easy to
  build web servers and routes.

---

## 2. Project structure

```
CrudApi/
├── server.js              # entry point: wires everything up and starts the server
├── package.json            # list of dependencies and "shortcuts" (scripts)
├── .env.example             # configuration template (copy it to .env)
├── .gitignore                # files Git should ignore (e.g. .env)
├── db/
│   ├── schema.sql            # creates the tables in the database
│   ├── seed.sql               # inserts sample data
│   ├── connection.js          # sets up the MySQL connection
│   ├── sslOptions.js           # handles the SSL/CA certificate for cloud databases
│   └── runSql.js               # runs a .sql file using only Node
├── controllers/
│   ├── usersController.js     # logic for the Users CRUD
│   └── todosController.js     # logic for the Todos CRUD
└── routes/
    ├── users.js                # declares the /api/users routes
    └── todos.js                  # declares the /api/todos routes
```

Flow of a request, for example `GET /api/users`:

`server.js` receives the request → sees the URL starts with `/api/users`
→ forwards it to `routes/users.js` → which points to the `getAllUsers`
function in `controllers/usersController.js` → which queries MySQL
through `db/connection.js` → and returns the result as JSON.

---

## 3. Running the project on your machine

### 3.1. Prerequisites

Install [Node.js](https://nodejs.org) (version 18 or newer — the
installer already includes `npm`). To check whether it's already
installed, open a terminal and run:

```bash
node -v
npm -v
```

If a version number shows up, you're good to go.

### 3.2. Install the dependencies

Inside the project folder:

```bash
npm install
```

This reads `package.json` and downloads everything the project needs
(Express, mysql2, etc.) into a `node_modules` folder (which does not go
to GitHub — see `.gitignore`).

### 3.3. Set up your `.env`

```bash
cp .env.example .env
```

Then open `.env` in a text editor and fill in `DB_HOST`, `DB_PORT`,
`DB_USER`, `DB_PASSWORD`, `DB_NAME` with your MySQL database's details.
If you haven't created a database yet, see section 4 (Aiven.io) first.

### 3.4. Create the tables and insert sample data

```bash
npm run migrate  
npm run seed     
```

### 3.5. Start the server

```bash
npm start
```

You should see: `Server running at http://localhost:3000`. Open that
address in your browser — you should see a JSON message saying the API
is up.

(While developing, `npm run dev` restarts the server automatically every
time you save a file — optional, but very handy.)

---

## 4. Creating the database on Aiven.io

[Aiven.io](https://aiven.io) offers a free MySQL plan in the cloud — no
need to install any database on your own machine.

1. Create an account at https://console.aiven.io (you can sign in with
   Google/GitHub).
2. In the dashboard, click **"Create service"**.
3. Choose the **MySQL** service.
4. Choose the **Free** plan — if it's not available, pick the smallest
   paid plan on the cloud/region closest to you.
5. Give the service a name (e.g. `crud-api-db`) and click
   **Create service**.
6. Wait a few minutes until the status becomes **"Running"**.
7. Click the service and go to the **"Overview"** tab. There you'll
   find the **"Connection information"** section with:
   - `Host` → goes into `DB_HOST`
   - `Port` → goes into `DB_PORT`
   - `User` → goes into `DB_USER` (usually `avnadmin`)
   - `Password` → goes into `DB_PASSWORD`
   - `Default database` → goes into `DB_NAME` (usually `defaultdb`)
8. Copy those values into your `.env` (or, later, into the Render
   environment variables — section 5). Leave `DB_SSL=true`, since Aiven
   requires an encrypted connection.
9. Run `npm run migrate` and `npm run seed` (section 3.4) pointing at
   this cloud database — done, the tables now exist on Aiven.

### 4.1. SSL certificate (extra step, required for Aiven)

Aiven requires an encrypted connection using its own certificate, which
Node.js doesn't recognize by default. If you run `npm run migrate` and
get the error `self-signed certificate in certificate chain`, do this:

1. On the service dashboard, in the same "Connection information"
   section, find the **"CA certificate"** row and click **"Show"**.
2. Copy the entire text (from `-----BEGIN CERTIFICATE-----` to
   `-----END CERTIFICATE-----`).
3. Paste that content into a new file called `ca.pem`, inside the
   project's `db/` folder (i.e. `db/ca.pem`).
4. Done — `db/sslOptions.js` automatically detects this file and starts
   trusting that certificate. Run `npm run migrate` again.

This `ca.pem` file is **not secret** (it's just the certificate
authority's public key), so it's fine for it to live in the repository
if you want.

---

## 5. Deploying to Render.com

[Render](https://render.com) can run the API directly from a GitHub
repository, for free (on the free plan, the service "sleeps" after a
period of inactivity and takes a few seconds to wake up on the next
request — normal for study projects).

### 5.1. Push the project to GitHub

If you've never used Git/GitHub before:

1. Create an account at https://github.com.
2. Create a new repository (the **New** button), without checking any
   extra options (no README, no .gitignore — we already have our own).
3. In the terminal, inside the project folder:

```bash
git init
git add .
git commit -m "First version of the CRUD API"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

   (The `.env` file does **not** get pushed, because it's in
   `.gitignore` — and that's intentional, since it holds your
   passwords.)

### 5.2. Create the Web Service on Render

1. Create an account at https://render.com (you can sign in with
   GitHub).
2. Click **"New +"** → **"Web Service"**.
3. Connect your GitHub account and pick this project's repository.
4. Configure:
   - **Name**: any name, e.g. `crud-api`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Under **"Environment Variables"**, add (same values as your `.env`,
   from Aiven):
   - `DB_HOST`
   - `DB_PORT`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
   - `DB_SSL` = `true`
   - `PORT` (Render sets its own port automatically, but keeping this
     variable doesn't hurt — our `server.js` uses `process.env.PORT`
     when it exists)
6. Click **"Create Web Service"**. Render will install the dependencies
   and start the server. Watch the logs on screen.
7. Once the deploy finishes, Render gives you a public URL, something
   like `https://crud-api-xxxx.onrender.com`. Visit that URL — you
   should see the same "API running" message you saw locally.

Remember to have already run `npm run migrate` and `npm run seed`
against the Aiven database (section 4, step 9) — Render only runs the
API, it doesn't create the tables on its own.

Sources:
- [Aiven for MySQL free tier](https://aiven.io/docs/products/mysql/concepts/mysql-free-tier)
- [Always-Free MySQL Database Hosting | Aiven](https://aiven.io/free-mysql-database)
- [Platforms with a real free tier for developers in 2026 — Render](https://render.com/articles/platforms-with-a-real-free-tier-for-developers-in-2026)

---

## 6. Testing the API

### With your browser
Only works for GET requests. Open `http://localhost:3000/api/users`
(or your Render URL + `/api/users`) directly in the browser.

### With `curl` (terminal)

```bash
# List users
curl http://localhost:3000/api/users

# Get a specific user
curl http://localhost:3000/api/users/1

# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"New User","email":"new@example.com"}'

# Update a user
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name","email":"ana.souza@example.com"}'

# Delete a user
curl -X DELETE http://localhost:3000/api/users/1

# List a specific user's tasks
curl http://localhost:3000/api/users/2/todos

# Create a task
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"user_id":2,"title":"My task","description":"details"}'
```

### With Postman / Insomnia
If you'd rather use a graphical interface instead of the terminal,
install [Postman](https://www.postman.com/downloads/) or
[Insomnia](https://insomnia.rest/download) and build the same requests
above visually.

---

## 7. Full route reference

| Method | Route                    | What it does                               |
|--------|--------------------------|---------------------------------------------|
| GET    | `/api/users`             | Lists all users                             |
| GET    | `/api/users/:id`         | Gets a user by id                           |
| POST   | `/api/users`             | Creates a user (`name`, `email`)            |
| PUT    | `/api/users/:id`         | Updates a user (`name`, `email`)            |
| DELETE | `/api/users/:id`         | Deletes a user (and their tasks with it)    |
| GET    | `/api/todos`             | Lists every task                            |
| GET    | `/api/users/:id/todos`   | Lists a specific user's tasks               |
| GET    | `/api/todos/:id`         | Gets a task by id                           |
| POST   | `/api/todos`             | Creates a task (`user_id`, `title`, ...)    |
| PUT    | `/api/todos/:id`         | Updates a task                              |
| DELETE | `/api/todos/:id`         | Deletes a task                              |

---

## 8. Common problems

- **`ECONNREFUSED` or a database connection error**: check that
  `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME` in `.env`
  are correct, and that the MySQL service (local or on Aiven) is
  actually running.
- **`ER_ACCESS_DENIED_ERROR`**: wrong user or password in `.env`.
- **SSL/certificate error** (`self-signed certificate in certificate
  chain`): see section 4.1 — you need to save Aiven's certificate as
  `db/ca.pem`. If you're using a local MySQL without SSL configured,
  use `DB_SSL=false`.
- **`Table 'xxx.users' doesn't exist`**: you forgot to run
  `npm run migrate` before using the API.
- **Port 3000 already in use**: change the `PORT` value in `.env`.

---

## 9. Next steps (if you want to go further)

- Add authentication (login/password) to protect the routes.
- Add stronger input validation (e.g. with the `joi` or `zod` library).
- Write automated tests (e.g. with `jest` + `supertest`).
- Add pagination to the listings (`GET /api/users?page=2`).
