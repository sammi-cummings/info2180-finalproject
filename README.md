# INFO2180 Final Project — Dolphin CRM

## Project Overview

Dolphin CRM is a web-based Customer Relationship Management (CRM) system developed as a group project for INFO2180 — Web Development at The University of the West Indies, Mona.

The application allows authenticated users to manage customer contacts, sales leads, support requests and customer interaction notes through a centralized dashboard.

## Group Members

| Name 
|---|
| Demarkie Brown |
| Solay Wellington |
| Donica Anderson |
| Rheanna Harrison |
| Samuel Cummings | 

## Features

- User authentication and session management.
- Role-based access control for administrators and members.
- User creation and management.
- Customer contact creation.
- Dashboard displaying customer contacts.
- Filtering by Sales Lead, Support and Assigned to Me.
- Viewing individual contact details.
- Switching between Sales Lead and Support contact types.
- Contact assignment.
- Adding and viewing customer interaction notes.
- AJAX-based navigation and dynamic content updates.
- Responsive user interface.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- AJAX (Fetch API)
- PHP
- MySQL
- Git and GitHub

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sammi-cummings/info2180-finalproject.git
```

Place the project folder inside your local web server's document root, such as the `htdocs` directory in XAMPP or MAMP.

### 2. Start the Local Server

Start Apache and MySQL using XAMPP, MAMP or another compatible local development environment.

### 3. Configure the Database

Import the SQL file located at:

```text
sql/schema.sql
```

This file contains the database schema required by the application.

### 4. Configure the Database Connection

Open:

```text
php/db.php
```

Update the database host, port, username and password as necessary to match your local MySQL configuration.

### 5. Run the Application

For XAMPP, navigate to:

```text
http://localhost/info2180-finalproject/
```

For MAMP using its default Apache port, navigate to:

```text
http://localhost:8888/info2180-finalproject/
```

## Default Administrator Credentials

| Field | Value |
|---|---|
| Email | admin@project2.com |
| Password | password123 |

These credentials are intended for local demonstration and assessment purposes.

## Project Structure

```text
info2180-finalproject/
├── css/
│   └── styles.css
├── html/
│   ├── contact_details.html
│   ├── dashboard.html
│   ├── login.html
│   ├── new_contact.html
│   └── users.html
├── js/
│   ├── app.js
│   ├── contact_details.js
│   ├── contacts.js
│   ├── login.js
│   ├── new_contact.js
│   ├── notes.js
│   └── users.js
├── php/
├── sql/
│   └── schema.sql
├── index.html
└── README.md
```

## Development and Collaboration

The project was developed collaboratively using Git and GitHub. Individual components were developed in separate feature branches and subsequently integrated into the main branch.

The feature branches include:

- database-auth
- user-management
- contact-creation
- dashboard-contact-details
- notes-management

## Testing

The application was tested for authentication, access control, user management, contact creation, dashboard filtering, contact details, contact type switching and notes management.

All 13 PHP files and all 7 JavaScript files passed syntax validation.

## Known Limitations

The Assign to Me functionality requires further verification to ensure that contact reassignment consistently persists in the database.

## Course Information

**Course:** INFO2180 — Web Development

**Institution:** The University of the West Indies, Mona

**Academic Year:** 2026/2027

**Project:** Dolphin CRM — Final Group Project
