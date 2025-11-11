const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

const usersFile = "./users.json";
const tasksFile = "./tasks.json";

// Helper: Read/Write JSON files
const readJSON = (file) => {
  if (!fs.existsSync(file)) fs.writeFileSync(file, "[]");
  return JSON.parse(fs.readFileSync(file));
};

const writeJSON = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

// ---------- ROUTES ----------

// Home -> Redirect to login
app.get("/", (req, res) => {
  if (req.session.userId) return res.redirect("/dashboard");
  res.redirect("/login");
});

// ---------- SIGNUP ----------
app.get("/signup", (req, res) => {
  res.render("signup", { error: null });
});

app.post("/signup", (req, res) => {
  const { username, password } = req.body;
  let users = readJSON(usersFile);

  if (users.find((u) => u.username === username)) {
    return res.render("signup", { error: "Username already exists!" });
  }

  const newUser = {
    id: uuidv4(),
    username,
    password,
  };
  users.push(newUser);
  writeJSON(usersFile, users);
  res.redirect("/login");
});

// ---------- LOGIN ----------
app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = readJSON(usersFile);
  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) return res.render("login", { error: "Invalid credentials!" });

  req.session.userId = user.id;
  req.session.username = user.username;
  res.redirect("/dashboard");
});

// ---------- DASHBOARD ----------
app.get("/dashboard", (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const tasks = readJSON(tasksFile).filter((t) => t.userId === req.session.userId);
  res.render("dashboard", { username: req.session.username, tasks });
});

// ---------- ADD TASK ----------
app.post("/add-task", (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const { title } = req.body;
  const tasks = readJSON(tasksFile);

  const newTask = {
    id: uuidv4(),
    userId: req.session.userId,
    title,
    status: "Pending",
  };
  tasks.push(newTask);
  writeJSON(tasksFile, tasks);

  res.redirect("/dashboard");
});

// ---------- UPDATE TASK ----------
app.post("/update-task/:id", (req, res) => {
  const { id } = req.params;
  const tasks = readJSON(tasksFile);

  const task = tasks.find((t) => t.id === id && t.userId === req.session.userId);
  if (task) {
    task.status = task.status === "Pending" ? "Completed" : "Pending";
    writeJSON(tasksFile, tasks);
  }
  res.redirect("/dashboard");
});

// ---------- DELETE TASK ----------
app.post("/delete-task/:id", (req, res) => {
  const { id } = req.params;
  let tasks = readJSON(tasksFile);

  tasks = tasks.filter((t) => !(t.id === id && t.userId === req.session.userId));
  writeJSON(tasksFile, tasks);

  res.redirect("/dashboard");
});

// ---------- LOGOUT ----------
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

// ---------- SERVER ----------
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
