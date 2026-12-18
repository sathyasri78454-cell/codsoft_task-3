# Task 5 – Cloud-Based Student Management System

## Features
- Supabase email/password sign-up and login
- Add student profile and academic information
- Store department, roll number and email
- Store attendance percentage and marks
- View, edit and delete student records
- Row Level Security: each signed-in user sees and manages only their own records

## Setup
1. Create a Supabase project and enable Email under Authentication -> Providers.
2. Run `setup.sql` in the Supabase SQL Editor.
3. Copy Project URL and anon/public key from Project Settings -> API.
4. Paste them into `config.js`. Do not use the service_role key in browser code.
5. Open the folder in VS Code and run `index.html` with Live Server.
6. Create an account, log in and add sample student details.

## Files
- `index.html`: login, student form and records section
- `style.css`: responsive page styling
- `config.js`: Supabase connection
- `script.js`: authentication and student CRUD functions
- `setup.sql`: student table, constraints and RLS policies

## Important scope note
This is a learning prototype with one authenticated user role. The CodSoft brief mentions
administrator, teacher and student roles. To meet that requirement fully, add role profiles
and role-specific permissions before presenting it as a complete role-based system.
