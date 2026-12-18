let currentUser = null;
let editingId = null;
const $ = (id) => document.getElementById(id);
const message = (text, bad = false) => {
  $("message").textContent = text;
  $("message").style.color = bad ? "#b91c1c" : "#047857";
};
function authMessage(text) { $("authStatus").textContent = text; }

async function signUp() {
  const { error } = await supabaseClient.auth.signUp({
    email: $("email").value.trim(), password: $("password").value
  });
  authMessage(error ? error.message : "Account request sent. Check your email if confirmation is enabled.");
}
async function logIn() {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: $("email").value.trim(), password: $("password").value
  });
  if (error) return authMessage(error.message);
  currentUser = data.user;
  authMessage(`Logged in as ${currentUser.email}`);
  loadStudents();
}
async function logOut() {
  const { error } = await supabaseClient.auth.signOut();
  currentUser = null;
  $("studentList").textContent = "Log in to view students.";
  resetForm();
  authMessage(error ? error.message : "Logged out.");
}
function resetForm() {
  $("studentForm").reset();
  $("attendance").value = 0;
  $("marks").value = 0;
  editingId = null;
  $("formTitle").textContent = "Add student";
  $("saveBtn").textContent = "Save student";
  $("cancelEditBtn").hidden = true;
}

async function saveStudent(event) {
  event.preventDefault();
  if (!currentUser) return message("Please log in first.", true);

  const student = {
    name: $("studentName").value.trim(),
    roll_number: $("rollNumber").value.trim(),
    department: $("department").value.trim(),
    email: $("studentEmail").value.trim().toLowerCase(),
    attendance: Number($("attendance").value),
    marks: Number($("marks").value),
    created_by: currentUser.id
  };
  if (!student.name || !student.roll_number || !student.department || !student.email) {
    return message("Please complete all fields.", true);
  }
  if (student.attendance < 0 || student.attendance > 100 || student.marks < 0 || student.marks > 100) {
    return message("Attendance and marks must be between 0 and 100.", true);
  }

  let result;
  if (editingId) {
    const { created_by, ...updates } = student;
    result = await supabaseClient.from("students").update(updates)
      .eq("id", editingId).eq("created_by", currentUser.id);
  } else {
    result = await supabaseClient.from("students").insert(student);
  }
  if (result.error) return message(result.error.message, true);
  message(editingId ? "Student updated successfully." : "Student added successfully.");
  resetForm();
  loadStudents();
}

async function loadStudents() {
  if (!currentUser) return;
  const { data, error } = await supabaseClient.from("students")
    .select("*").order("created_at", { ascending: false });
  if (error) { message(error.message, true); return; }

  const list = $("studentList");
  list.replaceChildren();
  if (!data.length) { list.textContent = "No student records yet."; return; }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const table = document.createElement("table");
  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Name", "Roll No.", "Department", "Email", "Attendance", "Marks", "Actions"].forEach(label => {
    const th = document.createElement("th"); th.textContent = label; headRow.append(th);
  });
  head.append(headRow);
  const body = document.createElement("tbody");

  data.forEach(student => {
    const row = document.createElement("tr");
    [student.name, student.roll_number, student.department, student.email,
     `${student.attendance}%`, `${student.marks}/100`].forEach(value => {
      const td = document.createElement("td"); td.textContent = value; row.append(td);
    });
    const actionCell = document.createElement("td");
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => startEdit(student);
    const remove = document.createElement("button");
    remove.textContent = "Delete"; remove.className = "light";
    remove.onclick = () => deleteStudent(student.id);
    actionCell.append(edit, remove); row.append(actionCell); body.append(row);
  });
  table.append(head, body); wrap.append(table); list.append(wrap);
}

function startEdit(student) {
  editingId = student.id;
  $("studentName").value = student.name;
  $("rollNumber").value = student.roll_number;
  $("department").value = student.department;
  $("studentEmail").value = student.email;
  $("attendance").value = student.attendance;
  $("marks").value = student.marks;
  $("formTitle").textContent = "Edit student";
  $("saveBtn").textContent = "Update student";
  $("cancelEditBtn").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function deleteStudent(id) {
  if (!confirm("Delete this student record?")) return;
  const { error } = await supabaseClient.from("students").delete()
    .eq("id", id).eq("created_by", currentUser.id);
  if (error) return message(error.message, true);
  message("Student deleted.");
  loadStudents();
}

$("signupBtn").addEventListener("click", signUp);
$("loginBtn").addEventListener("click", logIn);
$("logoutBtn").addEventListener("click", logOut);
$("studentForm").addEventListener("submit", saveStudent);
$("cancelEditBtn").addEventListener("click", resetForm);
$("refreshBtn").addEventListener("click", loadStudents);
supabaseClient.auth.getSession().then(({ data }) => {
  currentUser = data.session?.user || null;
  if (currentUser) { authMessage(`Logged in as ${currentUser.email}`); loadStudents(); }
});
