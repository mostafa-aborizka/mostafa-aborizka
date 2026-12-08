# Hi, I'm Mostafa 👋

🎓 Computer Science graduate from **Mansoura University**  
⚙️ **Backend Developer** building REST APIs with **Node.js, Express & PostgreSQL**  
🐧 Linux • Docker • AWS foundations  
💼 **Open to junior backend developer roles**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Linux](https://img.shields.io/badge/Linux-FCC624?logo=linux&logoColor=black)
![AWS](https://img.shields.io/badge/AWS-232F3E?logo=amazonwebservices&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?logo=git&logoColor=white)

---

## 🚀 About Me
I'm a Computer Science graduate who builds backend systems the way they'll be run in production: secured, tested, containerized, and safe under concurrent use.

My Linux and cloud background shapes how I write backend code. I care about health checks, graceful shutdown, environment validation, and deployments that don't surprise anyone.

I focus on **learning by building**, documenting what I learn, and turning theory into real projects.

---

## ⭐ Featured Project: Clinic Appointment System
**[ClinicAppointmentSystem](https://github.com/mostafa-aborizka/ClinicAppointmentSystem)** is a REST API that runs a clinic's appointment workflow, from booking to consultation records.

- **Role-based access control:** JWT authentication for four roles (patient, doctor, receptionist, admin), with ownership checks so users only reach their own data
- **Correct under concurrency:** double-booking is blocked by a partial unique index in PostgreSQL, and status changes are guarded updates so simultaneous requests can't both succeed
- **Full appointment lifecycle:** request, confirm or decline, check-in, complete or no-show, plus reschedule requests with approval
- **Time-zone-aware scheduling:** slots generated from weekly schedules and per-date exceptions, stored in UTC
- **Unit and integration tests** with Supertest against a real PostgreSQL database
- **Production-minded:** rate limiting, Helmet and CORS, bcrypt, graceful shutdown, fail-fast config validation, and a multi-stage Docker image with a health check

**Stack:** Node.js · Express 5 · PostgreSQL · Prisma · JWT · Docker

---

## 🛠️ Skills & Tools
- **Backend:** Node.js, Express, REST API design, JWT authentication, role-based authorization
- **Databases:** PostgreSQL, Prisma ORM, schema design and migrations
- **Testing:** Node's built-in test runner, Supertest (unit and integration tests)
- **DevOps & Tooling:** Docker, Docker Compose, Linux, Bash scripting, Git & GitHub
- **Cloud:** AWS (Cloud Essentials)
- **Foundations:** Networking basics, OS concepts

---

## 📌 Current Focus
- Going deeper on backend design: validation, error handling, and testing
- Building more REST APIs and full-stack projects with Node.js, Express and PostgreSQL

---

## 📂 More Projects
- **[TaskManager](https://github.com/mostafa-aborizka/TaskManager)**: Dockerized full-stack task manager with user registration and login, JWT authentication, and per-user todo lists with full CRUD. Migrations run automatically when the container starts.  
  *Node.js · Express 5 · PostgreSQL · Prisma · JWT · Docker Compose*
- **[TravelTracker](https://github.com/mostafa-aborizka/TravelTracker)**: Web app for tracking the countries you've visited. Add countries by name (with partial, case-insensitive search), see them highlighted on an SVG world map, and get duplicate and validation errors back from the database.  
  *Node.js · Express · EJS · PostgreSQL*
- **[Shell-Scripts](https://github.com/mostafa-aborizka/Shell-Scripts)**: Bash scripting mini-projects and Linux automation

---

## 📫 Get in Touch
- **LinkedIn:** https://www.linkedin.com/in/mostafa-aborizka-a762392b6/
- **Email:** mostafaaborizka1@gmail.com

---

⭐️ Always learning. Always building.
