require("dotenv").config();
const express = require("express");
const path = require("path");
const crypto = require("crypto");
const connectDB = require("./config/database");
const studentRoutes = require("./routes/studentRoute");
const teacherRoutes = require("./routes/teacherRoute");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

const AUTH_USERNAME = process.env.AUTH_USERNAME || "admin";
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || "admin123";
const AUTH_SECRET = process.env.AUTH_SECRET || crypto.randomBytes(32).toString("hex");
const COOKIE_NAME = "jrcb_auth";
const SESSION_TTL_SECONDS = 8 * 60 * 60;

function sign(value) {
    return crypto.createHmac("sha256", AUTH_SECRET).update(value).digest("base64url");
}

function isAuthenticated(req) {
    const token = (req.headers.cookie || "").split(";").map(part => part.trim())
        .find(part => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
    if (!token) return false;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return false;
    const expected = sign(payload);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return false;
    try {
        const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        return session.username === AUTH_USERNAME && session.exp > Date.now();
    } catch {
        return false;
    }
}

app.get("/login", (req, res) => {
    if (isAuthenticated(req)) return res.redirect("/dashboard");
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.post("/login", (req, res) => {
    const { username = "", password = "" } = req.body;
    const usernameMatches = typeof username === "string" && username === AUTH_USERNAME;
    const passwordMatches = typeof password === "string" && password === AUTH_PASSWORD;
    if (!usernameMatches || !passwordMatches) {
        return res.redirect(303, "/login?error=1");
    }
    const payload = Buffer.from(JSON.stringify({ username: AUTH_USERNAME, exp: Date.now() + SESSION_TTL_SECONDS * 1000 })).toString("base64url");
    const cookieOptions = [
        `${COOKIE_NAME}=${payload}.${sign(payload)}`,
        `Max-Age=${SESSION_TTL_SECONDS}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax"
    ];
    if (process.env.NODE_ENV === "production") cookieOptions.push("Secure");
    res.setHeader("Set-Cookie", cookieOptions.join("; "));
    res.redirect("/dashboard");
});

app.post("/logout", (req, res) => {
    const cookieOptions = [`${COOKIE_NAME}=`, "Max-Age=0", "Path=/", "HttpOnly", "SameSite=Lax"];
    if (process.env.NODE_ENV === "production") cookieOptions.push("Secure");
    res.setHeader("Set-Cookie", cookieOptions.join("; "));
    res.redirect("/login");
});

app.use((req, res, next) => {
    const protectedPath = /^\/(dashboard|students|teachers)(?:\.html)?(?:\/|$)/.test(req.path)
        || /^\/api\/(students|teachers)(?:\/|$)/.test(req.path);
    if (!protectedPath || isAuthenticated(req)) return next();
    if (req.path.startsWith("/api/")) return res.status(401).json({ error: "Authentication required" });
    return res.redirect("/login");
});

app.use(express.static(path.join(__dirname, "public")));
app.use("/students", studentRoutes);
app.use("/teachers", teacherRoutes);
app.use("/api/students", studentRoutes.apiRouter);
app.use("/api/teachers", teacherRoutes.apiRouter);
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/dashboard", (req, res) => res.sendFile(path.join(__dirname, "public", "dashboard.html")));
app.get("/", (req, res) => res.redirect("/login"));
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
