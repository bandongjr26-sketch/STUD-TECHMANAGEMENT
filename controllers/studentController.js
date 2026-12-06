const mongoose = require("mongoose");
const Student = require("../models/Student");

const parsePagination = (query) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
    return { page, limit, skip: (page - 1) * limit };
};

exports.getStudents = async (req, res, next) => {
    try {
        const { page, limit, skip } = parsePagination(req.query);
        const filter = {};
        const q = String(req.query.q || "").trim();
        if (q) {
            const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const fields = [
                { name: { $regex: escaped, $options: "i" } },
                { email: { $regex: escaped, $options: "i" } },
                { course: { $regex: escaped, $options: "i" } }
            ];
            if (mongoose.isValidObjectId(q)) fields.push({ _id: q });
            filter.$or = fields;
        }
        if (req.query.course) filter.course = { $regex: String(req.query.course).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
        if (req.query.yearLevel && ["1", "2", "3", "4"].includes(String(req.query.yearLevel))) filter.yearLevel = Number(req.query.yearLevel);
        const [students, total] = await Promise.all([
            Student.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
            Student.countDocuments(filter)
        ]);
        res.json({ data: students, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (error) { next(error); }
};

exports.getStudentById = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID." });
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.json(student);
    } catch (error) { next(error); }
};

exports.createStudent = async (req, res, next) => {
    try {
        const student = await Student.create({ name: req.body.name, email: req.body.email, course: req.body.course, yearLevel: req.body.yearLevel });
        res.status(201).json(student);
    } catch (error) { next(error); }
};

exports.updateStudent = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID." });
        const student = await Student.findByIdAndUpdate(req.params.id,
            { name: req.body.name, email: req.body.email, course: req.body.course, yearLevel: req.body.yearLevel },
            { new: true, runValidators: true, omitUndefined: true });
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.json(student);
    } catch (error) { next(error); }
};

exports.deleteStudent = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid student ID." });
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.json({ message: "Student deleted successfully." });
    } catch (error) { next(error); }
};
