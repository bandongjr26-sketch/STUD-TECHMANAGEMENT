require("dotenv").config();
const express = require("express");
const path = require("path");
const connectDB = require("./config/database");
const studentRoutes = require("./routes/studentRoute");
const teacherRoutes = require("./routes/teacherRoute");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/students", studentRoutes);
app.use("/teachers", teacherRoutes);
app.use("/api/students", studentRoutes.apiRouter);
app.use("/api/teachers", teacherRoutes.apiRouter);
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/", (req, res) => res.redirect("/students"));
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 3000;
if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
    }).catch(error => {
        console.error("Unable to start server:", error.message);
        process.exitCode = 1;
    });
}

module.exports = app;
