const mongoose = require("mongoose");
const Teacher = require("../models/Teacher");

exports.getTeachers = async (req, res, next) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const filter = {};
        const q = String(req.query.q || "").trim();
        if (q) {
            const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const fields = ["name", "email", "subject", "department"].map(field => ({ [field]: { $regex: escaped, $options: "i" } }));
            if (mongoose.isValidObjectId(q)) fields.push({ _id: q });
            filter.$or = fields;
        }
        if (req.query.department) filter.department = { $regex: String(req.query.department).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
        if (req.query.subject) filter.subject = { $regex: String(req.query.subject).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
        const [teachers, total] = await Promise.all([
            Teacher.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
            Teacher.countDocuments(filter)
        ]);
        res.json({ data: teachers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) { next(error); }
};

exports.getTeacherById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid teacher ID." });
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found." });
        res.json(teacher);
    } catch (error) { next(error); }
};

exports.createTeacher = async (req, res, next) => {
    try {
        const teacher = await Teacher.create({ name: req.body.name, email: req.body.email, subject: req.body.subject, department: req.body.department });
        res.status(201).json(teacher);
    } catch (error) { next(error); }
};

exports.updateTeacher = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid teacher ID." });
        const teacher = await Teacher.findByIdAndUpdate(req.params.id,
            { name: req.body.name, email: req.body.email, subject: req.body.subject, department: req.body.department },
            { new: true, runValidators: true, omitUndefined: true });
        if (!teacher) return res.status(404).json({ message: "Teacher not found." });
        res.json(teacher);
    } catch (error) { next(error); }
};

exports.deleteTeacher = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid teacher ID." });
        const teacher = await Teacher.findByIdAndDelete(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found." });
        res.json({ message: "Teacher deleted successfully." });
    } catch (error) { next(error); }
};
