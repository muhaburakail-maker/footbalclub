const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();

// --- 1. MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- 2. DATABASE CONNECTION ---
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", 
    database: "epms" 
});

db.connect((err) => {
    if (err) {
        console.error("❌ Database Connection Error: " + err.message);
    } else {
        console.log("✅ Connected to MySQL Database: epms");
    }
});

// --- 3. AUTHENTICATION (Login & Register) ---
app.post("/api/register", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: "Uzuza byose!" });

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
        db.query(sql, [username, hashedPassword], (err) => {
            if (err) return res.status(500).json({ message: "Username is already taken" });
            res.status(201).json({ message: "Account created!" });
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username = ?";
    db.query(sql, [username], async (err, results) => {
        if (err) return res.status(500).json({ message: err.message });
        if (results.length === 0) return res.status(401).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, results[0].password);
        if (isMatch) {
            res.json({ 
                message: "Login successful!", 
                user: { id: results[0].id, username: results[0].username } 
            });
        } else {
            res.status(401).json({ message: "Invalid password" });
        }
    });
});

// --- 4. DEPARTMENTS ---
app.get("/api/departments", (req, res) => {
    const sql = "SELECT * FROM department ORDER BY departmentCode DESC";
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ message: "Error fetching departments" });
        res.json(result);
    });
});

app.post("/api/departments", (req, res) => {
    const { departmentCode, departmentName, grossSalary } = req.body;
    const sql = "INSERT INTO department (departmentCode, departmentName, grossSalary) VALUES (?, ?, ?)";
    db.query(sql, [departmentCode, departmentName, grossSalary], (err) => {
        if (err) return res.status(500).json({ message: err.code === 'ER_DUP_ENTRY' ? "Code isanzwe ihari!" : "Error" });
        res.status(201).json({ message: "Department created!" });
    });
});

// --- 5. EMPLOYEES MANAGEMENT ---
app.get("/api/employees", (req, res) => {
    const sql = `
        SELECT e.*, d.departmentName 
        FROM employees e 
        LEFT JOIN department d ON e.departmentCode = d.departmentCode 
        ORDER BY e.hired_date DESC
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(result);
    });
});

app.post("/api/employees", (req, res) => {
    const { e_number, first_name, last_name, position, telephone, address, gender, hired_date, departmentCode } = req.body;
    const sql = `INSERT INTO employees (e_number, first_name, last_name, position, telephone, address, gender, hired_date, departmentCode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.query(sql, [e_number, first_name, last_name, position, telephone, address, gender, hired_date, departmentCode], (err) => {
        if (err) return res.status(500).json({ message: "Error: " + err.message });
        res.status(201).json({ message: "Employee saved!" });
    });
});

app.put("/api/employees/:id", (req, res) => {
    const { first_name, last_name, position, telephone, address, gender, hired_date, departmentCode } = req.body;
    const sql = `UPDATE employees SET first_name=?, last_name=?, position=?, telephone=?, address=?, gender=?, hired_date=?, departmentCode=? WHERE e_number=?`;
    db.query(sql, [first_name, last_name, position, telephone, address, gender, hired_date, departmentCode, req.params.id], (err) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Updated successfully!" });
    });
});

app.delete("/api/employees/:id", (req, res) => {
    db.query("DELETE FROM employees WHERE e_number = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Employee deleted!" });
    });
});

// --- 6. PAYROLL (Salaries) ---

app.get("/api/salaries", (req, res) => {
    const sql = `
        SELECT 
            s.*, 
            CONCAT(e.first_name, ' ', e.last_name) AS employee_name
        FROM salaries s
        JOIN employees e ON s.employee_id = e.e_number
        ORDER BY s.id DESC
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(result);
    });
});

app.post("/api/salaries", (req, res) => {
    const { employee_id, gross_salary, total_deduction, net_salary, month } = req.body;
    const sql = `
        INSERT INTO salaries (employee_id, gross_salary, total_deduction, net_salary, month) 
        VALUES (?, ?, ?, ?, ?)
    `;
    db.query(sql, [employee_id, gross_salary, total_deduction, net_salary, month], (err) => {
        if (err) return res.status(500).json({ message: "Payment Error: " + err.message });
        res.status(201).json({ message: "Employee Paid Successfully!" });
    });
});

// --- 7. SERVER START ---
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend is running on: http://localhost:${PORT}`);
});