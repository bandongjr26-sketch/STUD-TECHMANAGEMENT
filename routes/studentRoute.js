const express = require("express");
const path = require("path");
const controller = require("../controllers/studentController");
const router = express.Router();
const apiRouter = express.Router();

router.get("/", (req, res) => res.sendFile(path.join(__dirname, "../public/students.html")));
apiRouter.get("/", controller.getStudents);
apiRouter.post("/", controller.createStudent);
apiRouter.get("/:id", controller.getStudentById);
apiRouter.put("/:id", controller.updateStudent);
apiRouter.delete("/:id", controller.deleteStudent);
router.use("/api", apiRouter);

router.apiRouter = apiRouter;
module.exports = router;
