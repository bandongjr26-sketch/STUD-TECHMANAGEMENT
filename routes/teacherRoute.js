const express = require("express");
const path = require("path");
const controller = require("../controllers/teacherController");
const router = express.Router();
const apiRouter = express.Router();

router.get("/", (req, res) => res.sendFile(path.join(__dirname, "../public/teachers.html")));
apiRouter.get("/", controller.getTeachers);
apiRouter.post("/", controller.createTeacher);
apiRouter.get("/:id", controller.getTeacherById);
apiRouter.put("/:id", controller.updateTeacher);
apiRouter.delete("/:id", controller.deleteTeacher);
router.use("/api", apiRouter);

router.apiRouter = apiRouter;
module.exports = router;
