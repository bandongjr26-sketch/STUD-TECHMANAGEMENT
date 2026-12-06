const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
    course: { type: String, required: true, trim: true, maxlength: 100 },
    yearLevel: { type: Number, required: true, min: 1, max: 4 }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);

