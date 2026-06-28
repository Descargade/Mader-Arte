import { Router, type IRouter } from "express";
import multer from "multer";
import { requireAdmin } from "../middleware/auth";

const router: IRouter = Router();

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    cb(null, allowed.includes(file.mimetype));
  },
});

router.post("/media/upload", requireAdmin, upload.single("file"), (req, res): void => {
  if (!req.file) {
    res.status(400).json({ error: "No se recibió ningún archivo" });
    return;
  }
  const url = `/uploads/${req.file.originalname}`;
  res.json({ url, filename: req.file.originalname });
});

export default router;
