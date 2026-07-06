const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const morgan = require("morgan");
const { MongoMemoryServer } = require("mongodb-memory-server");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-key";
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/maktab23";
const ADMIN_LOGIN = (process.env.ADMIN_LOGIN || "maktab23").trim().toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "mnalyb45m";
const GOOGLE_TRANSLATE_API_KEY = String(process.env.GOOGLE_TRANSLATE_API_KEY || "").trim();

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadsDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`),
});
const upload = multer({ storage });

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "teacher", "user"], default: "user" },
    teacherApproval: { type: String, enum: ["pending", "approved", "rejected"], default: "approved" },
    phone: { type: String, default: "" },
    profileUsername: { type: String, default: "" },
    avatar: { type: String, default: "" },
  },
  { timestamps: true }
);

const userPublic = (u) => ({
  id: u._id,
  fullName: u.fullName,
  email: u.role === "admin" ? "" : u.email,
  role: u.role,
  phone: u.role === "admin" ? "" : u.phone || "",
  username: u.profileUsername || "",
  avatar: u.avatar || "",
});

const newsSchema = new mongoose.Schema(
  {
    title: String,
    titleI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    shortText: String,
    shortTextI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    fullText: String,
    fullTextI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    image: String,
    videoUrl: String,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const achievementSchema = new mongoose.Schema(
  {
    name: String,
    nameI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    description: String,
    descriptionI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    image: String,
    videoUrl: String,
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const teacherSchema = new mongoose.Schema(
  {
    firstName: String,
    lastName: String,
    middleName: String,
    subject: String,
    subjectI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    description: String,
    descriptionI18n: {
      uz: { type: String, default: "" },
      en: { type: String, default: "" },
      ru: { type: String, default: "" },
    },
    image: String,
  },
  { timestamps: true }
);

const faqSchema = new mongoose.Schema({ question: String, answer: String }, { timestamps: true });
const bannerSchema = new mongoose.Schema({ title: String, description: String }, { timestamps: true });
const locationSchema = new mongoose.Schema(
  { address: String, phone: String, email: String, mapEmbedUrl: String },
  { timestamps: true }
);

const categorySchema = new mongoose.Schema({ name: { type: String, unique: true } }, { timestamps: true });
const adSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    video: { type: String, default: "" },
    linkUrl: { type: String, default: "" },
    format: { type: String, enum: ["banner", "popup", "carousel"], default: "banner" },
    placement: { type: String, default: "all-pages" },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
    startAt: { type: Date },
    endAt: { type: Date },
  },
  { timestamps: true }
);

const testSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    grade: { type: String, required: true },
    subject: { type: String, required: true },
    title: String,
    maxScore: { type: Number, default: 0 },
    /** "en" — test inglizcha; boshqa UI tillarida matnlar tarjima qilinmaydi */
    contentLang: { type: String, enum: ["en"] },
    questions: [
      {
        text: { type: String, required: true },
        answers: [{ type: String, required: true }],
        correctAnswerIndex: { type: Number, required: true },
        points: { type: Number, default: 1 },
        usePoints: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

const testResultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    test: { type: mongoose.Schema.Types.ObjectId, ref: "Test" },
    score: Number,
    percent: Number,
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    messages: [{ from: { type: String, enum: ["user", "admin"] }, text: String, createdAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const News = mongoose.model("News", newsSchema);
const Achievement = mongoose.model("Achievement", achievementSchema);
const Teacher = mongoose.model("Teacher", teacherSchema);
const Faq = mongoose.model("Faq", faqSchema);
const Banner = mongoose.model("Banner", bannerSchema);
const Location = mongoose.model("Location", locationSchema);
const Category = mongoose.model("Category", categorySchema);
const Ad = mongoose.model("Ad", adSchema);
const Test = mongoose.model("Test", testSchema);
const TestResult = mongoose.model("TestResult", testResultSchema);
const Chat = mongoose.model("Chat", chatSchema);

const translateCache = new Map();
const decodeHtmlEntities = (value) =>
  String(value || "")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

async function googleTranslateBatch(texts, target) {
  if (!GOOGLE_TRANSLATE_API_KEY) throw new Error("GOOGLE_TRANSLATE_API_KEY missing");
  if (!Array.isArray(texts) || texts.length === 0) return [];

  const toTranslate = [];
  const translated = new Array(texts.length);

  texts.forEach((text, idx) => {
    const clean = String(text || "");
    const cacheKey = `${target}::${clean}`;
    if (translateCache.has(cacheKey)) {
      translated[idx] = translateCache.get(cacheKey);
      return;
    }
    toTranslate.push({ idx, clean, cacheKey });
  });

  if (!toTranslate.length) return translated;

  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(GOOGLE_TRANSLATE_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: toTranslate.map((x) => x.clean),
      target,
      format: "text",
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.error) {
    throw new Error(data?.error?.message || "Google translate failed");
  }

  const list = Array.isArray(data?.data?.translations) ? data.data.translations : [];
  toTranslate.forEach((row, i) => {
    const translatedText = decodeHtmlEntities(String(list[i]?.translatedText || row.clean));
    translated[row.idx] = translatedText;
    translateCache.set(row.cacheKey, translatedText);
  });

  return translated;
}

async function translateOneSafe(text, target) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  if (target === "uz") return clean;
  try {
    const [translated] = await googleTranslateBatch([clean], target);
    if (translated) return String(translated);
  } catch {
    // ignore, try libre
  }
  try {
    const [translated] = await libreTranslateBatch([clean], target);
    if (translated) return String(translated);
  } catch {
    // ignore
  }
  return clean;
}

async function buildI18nValue(primaryUz, existing = {}) {
  const uz = String(primaryUz || "").trim();
  const prevEn = String(existing?.en || "").trim();
  const prevRu = String(existing?.ru || "").trim();
  const en = prevEn || (uz ? await translateOneSafe(uz, "en") : "");
  const ru = prevRu || (uz ? await translateOneSafe(uz, "ru") : "");
  return { uz, en, ru };
}

/** Google kaliti bo‘lmasa yoki xato bo‘lsa — ochiq LibreTranslate orqali (sayt tili bo‘yicha dinamik kontent). */
async function libreTranslateOne(text, target, baseUrl) {
  const clean = String(text || "");
  if (!clean) return clean;
  const cacheKey = `${target}::${clean}`;
  if (translateCache.has(cacheKey)) return translateCache.get(cacheKey);
  const url = `${String(baseUrl || "https://libretranslate.com").replace(/\/$/, "")}/translate`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: clean, source: "auto", target, format: "text" }),
  });
  const data = await res.json().catch(() => ({}));
  const out = decodeHtmlEntities(String(data.translatedText || clean));
  translateCache.set(cacheKey, out);
  return out;
}

async function libreTranslateBatch(texts, target) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  const base = process.env.LIBRETRANSLATE_URL || "https://libretranslate.com";
  const out = new Array(texts.length);
  const chunkSize = 5;
  for (let start = 0; start < texts.length; start += chunkSize) {
    const end = Math.min(start + chunkSize, texts.length);
    const slice = texts.slice(start, end);
    const chunk = await Promise.all(
      slice.map((t) => libreTranslateOne(t, target, base).catch(() => String(t || "")))
    );
    chunk.forEach((tr, j) => {
      out[start + j] = tr;
    });
  }
  return out;
}

const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
const decodeJwtPayload = (token) => {
  try {
    const part = String(token || "").split(".")[1] || "";
    if (!part) return null;
    const normalized = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4 || 4)) % 4);
    return JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
  } catch {
    return null;
  }
};

const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Token yo'q" });
  try {
    const payload = jwt.verify(header.split(" ")[1], JWT_SECRET);
    req.user = await User.findById(payload.id);
    if (!req.user) return res.status(401).json({ message: "Foydalanuvchi topilmadi" });
    next();
  } catch {
    res.status(401).json({ message: "Token xato" });
  }
};

const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: "Ruxsat yo'q" });
  next();
};

app.post("/api/auth/register", async (req, res) => {
  const fullName = String(req.body.fullName || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const confirmPassword = String(req.body.confirmPassword || "");
  if (!fullName || !email || !password) return res.status(400).json({ message: "Maydonlar to'ldirilmagan" });
  if (!/@gmail\.com$/i.test(email)) return res.status(400).json({ message: "Email faqat @gmail.com bo'lishi kerak" });
  if (confirmPassword && password !== confirmPassword) return res.status(400).json({ message: "Parollar mos emas" });
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: "Email band" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    fullName,
    email,
    passwordHash,
    role: "user",
    teacherApproval: "approved",
  });
  res.json({ message: "Ro'yxatdan o'tildi", pending: false });
});

app.post("/api/auth/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ message: "Login xato" });
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Bunday foydalanuvchi yo'q" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Bunday foydalanuvchi yo'q" });
  if (user.role === "teacher" && user.teacherApproval !== "approved") {
    return res.status(403).json({ message: "O'qituvchi akkaunti hali tasdiqlanmagan" });
  }
  res.json({ token: signToken(user), user: userPublic(user) });
});

app.post("/api/auth/google", async (req, res) => {
  const credential = String(req.body.credential || "");
  const mode = req.body.mode === "register" ? "register" : "login";
  if (!credential) return res.status(400).json({ message: "Google credential yuborilmadi" });

  const payload = decodeJwtPayload(credential);
  const email = String(payload?.email || "").trim().toLowerCase();
  const fullName = String(payload?.name || payload?.given_name || "Google User").trim();
  if (!email) return res.status(400).json({ message: "Google email topilmadi" });

  let user = await User.findOne({ email });
  let created = false;
  if (mode === "login" && !user) {
    return res.status(401).json({ message: "Bu akkaunt ro'yxatdan o'tmagan" });
  }
  if (!user) {
    user = await User.create({
      fullName: fullName || "Google User",
      email,
      passwordHash: await bcrypt.hash(`google-${Date.now()}`, 10),
      role: "user",
      teacherApproval: "approved",
    });
    created = true;
  }

  if (user.role === "teacher" && user.teacherApproval !== "approved") {
    return res.status(403).json({ message: "O'qituvchi akkaunti hali tasdiqlanmagan" });
  }

  return res.json({
    token: signToken(user),
    user: userPublic(user),
    message:
      mode === "register"
        ? created
          ? "Google orqali ro'yxatdan o'tdingiz"
          : "Google akkaunt allaqachon mavjud, tizimga kirildi"
        : "Google orqali tizimga kirdingiz",
  });
});

app.get("/api/me", auth, (req, res) => res.json(userPublic(req.user)));

app.patch("/api/me", auth, async (req, res) => {
  const body = req.body || {};
  const patch = {};
  if (typeof body.fullName === "string") {
    const t = body.fullName.trim();
    if (!t) return res.status(400).json({ message: "Foydalanuvchi nomi bo'sh bo'lmasin" });
    patch.fullName = t;
  }
  if (typeof body.phone === "string") patch.phone = String(body.phone).trim().slice(0, 48);
  if (typeof body.username === "string") patch.profileUsername = String(body.username).trim().slice(0, 80);
  if (body.avatar !== undefined && body.avatar !== null && typeof body.avatar === "string") {
    const av = body.avatar;
    if (av.length > 1_200_000) return res.status(400).json({ message: "Rasm juda katta" });
    patch.avatar = av;
  }
  if (Object.keys(patch).length === 0) {
    const u = await User.findById(req.user._id).select("-passwordHash");
    return res.json(userPublic(u));
  }
  const user = await User.findByIdAndUpdate(req.user._id, patch, { new: true }).select("-passwordHash");
  res.json(userPublic(user));
});

const crudRoutes = (name, Model, withUpload = false, transformBody = null) => {
  app.get(`/api/${name}`, async (_, res) => res.json(await Model.find().sort({ createdAt: -1 })));
  app.get(`/api/${name}/:id`, async (req, res) => res.json(await Model.findById(req.params.id)));
  app.post(`/api/${name}`, auth, allow("admin"), withUpload ? upload.single("file") : (_, __, next) => next(), async (req, res) => {
    const body = { ...req.body };
    if (req.file) body.image = `/uploads/${req.file.filename}`;
    if (transformBody) {
      const transformed = await transformBody(body, null);
      Object.assign(body, transformed);
    }
    res.json(await Model.create(body));
  });
  app.put(`/api/${name}/:id`, auth, allow("admin"), withUpload ? upload.single("file") : (_, __, next) => next(), async (req, res) => {
    const body = { ...req.body };
    if (req.file) body.image = `/uploads/${req.file.filename}`;
    if (transformBody) {
      const existing = await Model.findById(req.params.id).lean();
      const transformed = await transformBody(body, existing);
      Object.assign(body, transformed);
    }
    res.json(await Model.findByIdAndUpdate(req.params.id, body, { new: true }));
  });
  app.delete(`/api/${name}/:id`, auth, allow("admin"), async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  });
};

const readRequiredI18n = (body, existing, key, fallbackValue = "") => {
  const uz = String(body?.[`${key}Uz`] ?? existing?.uz ?? fallbackValue ?? "").trim();
  const en = String(body?.[`${key}En`] ?? existing?.en ?? "").trim();
  const ru = String(body?.[`${key}Ru`] ?? existing?.ru ?? "").trim();
  if (!uz || !en || !ru) {
    const error = new Error(`${key} translations are required (uz/en/ru)`);
    error.status = 400;
    throw error;
  }
  return { uz, en, ru };
};

const transformNewsBody = async (body, existing) => {
  const titleI18n = readRequiredI18n(body, existing?.titleI18n, "title", body.title || existing?.title || "");
  const shortTextI18n = readRequiredI18n(body, existing?.shortTextI18n, "shortText", body.shortText || existing?.shortText || "");
  const fullTextI18n = readRequiredI18n(body, existing?.fullTextI18n, "fullText", body.fullText || existing?.fullText || "");
  return {
    title: titleI18n.uz,
    shortText: shortTextI18n.uz,
    fullText: fullTextI18n.uz,
    titleI18n,
    shortTextI18n,
    fullTextI18n,
  };
};

const transformAchievementBody = async (body, existing) => {
  const nameI18n = readRequiredI18n(body, existing?.nameI18n, "name", body.name || existing?.name || "");
  const descriptionI18n = readRequiredI18n(body, existing?.descriptionI18n, "description", body.description || existing?.description || "");
  return {
    name: nameI18n.uz,
    description: descriptionI18n.uz,
    nameI18n,
    descriptionI18n,
  };
};

const transformTeacherBody = async (body, existing) => {
  const subjectI18n = readRequiredI18n(body, existing?.subjectI18n, "subject", body.subject || existing?.subject || "");
  const descriptionI18n = readRequiredI18n(body, existing?.descriptionI18n, "description", body.description || existing?.description || "");
  return {
    firstName: String(body.firstName || existing?.firstName || "").trim(),
    lastName: String(body.lastName || existing?.lastName || "").trim(),
    middleName: String(body.middleName || existing?.middleName || "").trim(),
    subject: subjectI18n.uz,
    description: descriptionI18n.uz,
    subjectI18n,
    descriptionI18n,
  };
};

crudRoutes("news", News, true, transformNewsBody);
crudRoutes("achievements", Achievement, true, transformAchievementBody);
crudRoutes("teachers", Teacher, true, transformTeacherBody);
crudRoutes("faqs", Faq);
crudRoutes("banners", Banner);

app.get("/api/location", async (_, res) => {
  const loc = await Location.findOne();
  res.json(loc);
});
app.put("/api/location", auth, allow("admin"), async (req, res) => {
  const updated = await Location.findOneAndUpdate({}, req.body, { new: true, upsert: true });
  res.json(updated);
});

app.get("/api/categories", async (_, res) => res.json(await Category.find().sort({ name: 1 })));
app.post("/api/categories", auth, allow("admin"), async (req, res) => res.json(await Category.create(req.body)));
app.delete("/api/categories/:id", auth, allow("admin"), async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

const parseAdBody = (body = {}) => {
  const toDate = (value) => {
    const raw = String(value || "").trim();
    if (!raw) return undefined;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? undefined : d;
  };
  return {
    title: String(body.title || "").trim(),
    description: String(body.description || "").trim(),
    linkUrl: String(body.linkUrl || "").trim(),
    format: ["banner", "popup", "carousel"].includes(String(body.format)) ? String(body.format) : "banner",
    placement: String(body.placement || "all-pages").trim() || "all-pages",
    isActive: String(body.isActive ?? "true").toLowerCase() !== "false",
    priority: Number(body.priority || 0),
    startAt: toDate(body.startAt),
    endAt: toDate(body.endAt),
  };
};

app.get("/api/ads", async (req, res) => {
  const now = new Date();
  const placement = String(req.query.placement || "all-pages").trim();
  const list = await Ad.find({ isActive: true })
    .sort({ priority: -1, createdAt: -1 })
    .lean();
  const filtered = list.filter((ad) => {
    const startsOk = !ad.startAt || new Date(ad.startAt) <= now;
    const endsOk = !ad.endAt || new Date(ad.endAt) >= now;
    const placementOk = !placement || placement === "all-pages" || String(ad.placement || "all-pages") === placement || String(ad.placement || "") === "all-pages";
    return startsOk && endsOk && placementOk;
  });
  res.json(filtered);
});

app.get("/api/admin/ads", auth, allow("admin"), async (_, res) => {
  const list = await Ad.find().sort({ createdAt: -1 });
  res.json(list);
});

app.post("/api/admin/ads", auth, allow("admin"), upload.single("file"), async (req, res) => {
  const payload = parseAdBody(req.body || {});
  if (!payload.title) return res.status(400).json({ message: "Reklama sarlavhasi kiritilmagan" });
  if (req.file) {
    const filePath = `/uploads/${req.file.filename}`;
    if (String(req.file.mimetype || "").startsWith("video/")) {
      payload.video = filePath;
      payload.image = "";
    } else {
      payload.image = filePath;
      payload.video = "";
    }
  }
  const created = await Ad.create(payload);
  res.json(created);
});

app.put("/api/admin/ads/:id", auth, allow("admin"), upload.single("file"), async (req, res) => {
  const payload = parseAdBody(req.body || {});
  if (!payload.title) return res.status(400).json({ message: "Reklama sarlavhasi kiritilmagan" });
  if (req.file) {
    const filePath = `/uploads/${req.file.filename}`;
    if (String(req.file.mimetype || "").startsWith("video/")) {
      payload.video = filePath;
      payload.image = "";
    } else {
      payload.image = filePath;
      payload.video = "";
    }
  }
  const updated = await Ad.findByIdAndUpdate(req.params.id, payload, { new: true });
  res.json(updated);
});

app.delete("/api/admin/ads/:id", auth, allow("admin"), async (req, res) => {
  await Ad.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

const canManageTest = (actor, testOwnerId) => actor.role === "admin" || String(testOwnerId) === String(actor._id);

const leaderboardShortName = (fullName) => {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "Foydalanuvchi";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1]}`;
};

/** Barcha testlar bo'yicha jami ball — faqat ism (2 so'z) va ball; autentifikatsiyasiz. */
app.get("/api/tests/leaderboard-top", async (_, res) => {
  const results = await TestResult.find().populate("user", "fullName");
  const totals = new Map();
  const nameByUid = new Map();
  for (const r of results) {
    const u = r.user;
    const uid = u && u._id ? String(u._id) : "";
    if (!uid) continue;
    totals.set(uid, (totals.get(uid) || 0) + Number(r.score || 0));
    if (u?.fullName && !nameByUid.has(uid)) nameByUid.set(uid, u.fullName);
  }
  const rows = [...totals.entries()]
    .map(([uid, score]) => ({
      name: leaderboardShortName(nameByUid.get(uid) || ""),
      score,
    }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, 3);
  res.json(rows);
});

app.get("/api/tests", auth, async (req, res) => {
  const list = await Test.find()
    .sort({ createdAt: -1 })
    .populate("owner", "fullName email role");
  if (req.user.role === "admin") return res.json(list);
  return res.json(list.filter((t) => t.owner && (t.owner.role === "teacher" || String(t.owner._id) === String(req.user._id))));
});

app.get("/api/tests/mine", auth, allow("teacher", "admin"), async (req, res) => {
  if (req.user.role === "admin") {
    const list = await Test.find().sort({ createdAt: -1 }).populate("owner", "fullName email role");
    return res.json(list);
  }
  const list = await Test.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate("owner", "fullName email role");
  return res.json(list);
});

app.post("/api/tests", auth, allow("teacher", "admin"), async (req, res) => {
  const body = req.body || {};
  const questions = Array.isArray(body.questions) ? body.questions : [];
  const payload = {
    owner: req.user._id,
    grade: String(body.grade || "").trim(),
    subject: String(body.subject || "").trim(),
    title: String(body.title || "").trim(),
    maxScore: Number(body.maxScore || 0),
    questions: questions.map((q) => ({
      text: String(q.text || "").trim(),
      answers: Array.isArray(q.answers) ? q.answers.map((a) => String(a || "").trim()).filter(Boolean) : [],
      correctAnswerIndex: Number(q.correctAnswerIndex),
      points: Number(q.points || 1),
      usePoints: Boolean(q.usePoints),
    })),
  };
  if (String(body.contentLang || "").toLowerCase() === "en") payload.contentLang = "en";
  if (!payload.grade || !payload.subject || !payload.title || !payload.questions.length) {
    return res.status(400).json({ message: "Test ma'lumotlari to'liq emas" });
  }
  if (payload.questions.some((q) => !q.text || q.answers.length < 2 || q.correctAnswerIndex < 0 || q.correctAnswerIndex >= q.answers.length)) {
    return res.status(400).json({ message: "Savol/javoblar noto'g'ri kiritilgan" });
  }
  const created = await Test.create(payload);
  return res.json(await Test.findById(created._id).populate("owner", "fullName email role"));
});

app.put("/api/tests/:id", auth, allow("teacher", "admin"), async (req, res) => {
  const existing = await Test.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Test topilmadi" });
  if (!canManageTest(req.user, existing.owner)) return res.status(403).json({ message: "Ruxsat yo'q" });
  const body = req.body || {};
  const questions = Array.isArray(body.questions) ? body.questions : [];
  const payload = {
    grade: String(body.grade || existing.grade || "").trim(),
    subject: String(body.subject || existing.subject || "").trim(),
    title: String(body.title || existing.title || "").trim(),
    maxScore: Number(body.maxScore ?? existing.maxScore ?? 0),
    questions: questions.map((q) => ({
      text: String(q.text || "").trim(),
      answers: Array.isArray(q.answers) ? q.answers.map((a) => String(a || "").trim()).filter(Boolean) : [],
      correctAnswerIndex: Number(q.correctAnswerIndex),
      points: Number(q.points || 1),
      usePoints: Boolean(q.usePoints),
    })),
  };
  if (!payload.grade || !payload.subject || !payload.title || !payload.questions.length) {
    return res.status(400).json({ message: "Test ma'lumotlari to'liq emas" });
  }
  if (payload.questions.some((q) => !q.text || q.answers.length < 2 || q.correctAnswerIndex < 0 || q.correctAnswerIndex >= q.answers.length)) {
    return res.status(400).json({ message: "Savol/javoblar noto'g'ri kiritilgan" });
  }
  const updateOp =
    String(body.contentLang || "").toLowerCase() === "en"
      ? { $set: { ...payload, contentLang: "en" } }
      : { $set: payload, $unset: { contentLang: "" } };
  const updated = await Test.findByIdAndUpdate(req.params.id, updateOp, { new: true }).populate("owner", "fullName email role");
  return res.json(updated);
});

app.delete("/api/tests/:id", auth, allow("teacher", "admin"), async (req, res) => {
  const existing = await Test.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "Test topilmadi" });
  if (!canManageTest(req.user, existing.owner)) return res.status(403).json({ message: "Ruxsat yo'q" });
  await Test.findByIdAndDelete(req.params.id);
  await TestResult.deleteMany({ test: req.params.id });
  res.json({ ok: true });
});

app.post("/api/tests/:id/submit", auth, async (req, res) => {
  const test = await Test.findById(req.params.id);
  if (!test) return res.status(404).json({ message: "Test topilmadi" });
  let score = 0;
  const submitted = Array.isArray(req.body.answers) ? req.body.answers : [];
  let maxByQuestions = 0;
  test.questions.forEach((q, i) => {
    const points = q.usePoints ? Number(q.points || 1) : 0;
    maxByQuestions += points;
    if (Number(submitted[i]) === Number(q.correctAnswerIndex)) score += points;
  });
  const baseMax = Number(test.maxScore || 0) > 0 ? Number(test.maxScore) : maxByQuestions;
  const percent = baseMax > 0 ? Number(((score / baseMax) * 100).toFixed(2)) : 0;
  const result = await TestResult.create({ user: req.user._id, test: test._id, score, percent });
  res.json(result);
});
app.get("/api/my-results", auth, async (req, res) =>
  res.json(await TestResult.find({ user: req.user._id }).populate({ path: "test", populate: { path: "owner", select: "fullName email role" } }))
);

app.get("/api/tests/stats", auth, allow("teacher", "admin"), async (req, res) => {
  const tests = req.user.role === "admin" ? await Test.find().populate("owner", "fullName email role") : await Test.find({ owner: req.user._id }).populate("owner", "fullName email role");
  const testIds = tests.map((t) => t._id);
  const results = await TestResult.find({ test: { $in: testIds } }).populate("user", "fullName email");
  const byTest = {};
  const teacherTotals = {};

  for (const t of tests) {
    const ownResults = results.filter((r) => String(r.test) === String(t._id));
    const usersCount = new Set(ownResults.map((r) => String(r.user?._id || r.user))).size;
    const attempts = ownResults.length;
    const avgPercent = attempts ? Number((ownResults.reduce((s, r) => s + Number(r.percent || 0), 0) / attempts).toFixed(2)) : 0;
    const avgScore = attempts ? Number((ownResults.reduce((s, r) => s + Number(r.score || 0), 0) / attempts).toFixed(2)) : 0;
    const nameByUserId = new Map();
    for (const r of ownResults) {
      const uid = String(r.user?._id || r.user || "");
      if (!uid || nameByUserId.has(uid)) continue;
      const u = r.user;
      const label = u && typeof u === "object" ? String(u.fullName || u.email || "").trim() || "Noma'lum" : "Noma'lum";
      nameByUserId.set(uid, label);
    }
    const participantNames = [...nameByUserId.values()];
    byTest[String(t._id)] = {
      testId: t._id,
      title: t.title,
      grade: t.grade,
      subject: t.subject,
      usersCount,
      attempts,
      avgPercent,
      avgScore,
      maxScore: Number(t.maxScore || 0),
      owner: t.owner,
      participantNames,
    };
    const ownerId = String(t.owner?._id || t.owner || "");
    if (!teacherTotals[ownerId]) teacherTotals[ownerId] = { owner: t.owner, usersCount: 0, attempts: 0, testsCount: 0 };
    teacherTotals[ownerId].usersCount += usersCount;
    teacherTotals[ownerId].attempts += attempts;
    teacherTotals[ownerId].testsCount += 1;
  }

  return res.json({
    tests: Object.values(byTest),
    teachers: Object.values(teacherTotals),
  });
});

app.get("/api/chats", auth, async (req, res) => {
  if (req.user.role === "admin") return res.json(await Chat.find().populate("user", "fullName email"));
  const chat = await Chat.findOne({ user: req.user._id });
  res.json(chat || { user: req.user._id, messages: [] });
});
app.post("/api/chats/message", auth, async (req, res) => {
  const query = req.user.role === "admin" ? { _id: req.body.chatId } : { user: req.user._id };
  let chat = await Chat.findOne(query);
  if (!chat && req.user.role !== "admin") chat = await Chat.create({ user: req.user._id, messages: [] });
  if (!chat) return res.status(404).json({ message: "Chat topilmadi" });
  chat.messages.push({ from: req.user.role === "admin" ? "admin" : "user", text: req.body.text });
  await chat.save();
  res.json(chat);
});

// Admin: user bilan alohida chat (maxfiy) ochish/ko'rish
app.get("/api/admin/chats/:userId", auth, allow("admin"), async (req, res) => {
  const userId = req.params.userId;
  let chat = await Chat.findOne({ user: userId }).populate("user", "fullName email");
  if (!chat) chat = await Chat.create({ user: userId, messages: [] });
  chat = await Chat.findById(chat._id).populate("user", "fullName email");
  res.json(chat);
});

app.post("/api/admin/chats/:userId/message", auth, allow("admin"), async (req, res) => {
  const userId = req.params.userId;
  const text = String(req.body.text || "").trim();
  if (!text) return res.status(400).json({ message: "Matn bo'sh" });
  let chat = await Chat.findOne({ user: userId });
  if (!chat) chat = await Chat.create({ user: userId, messages: [] });
  chat.messages.push({ from: "admin", text });
  await chat.save();
  res.json(await Chat.findById(chat._id).populate("user", "fullName email"));
});

/** Public batch translation endpoint for dynamic content (admin/user entered text). */
app.post("/api/translate", async (req, res) => {
  const target = String(req.body?.target || "uz").trim().toLowerCase();
  const texts = Array.isArray(req.body?.texts) ? req.body.texts : [];
  const normalizedTarget = target === "en" || target === "ru" ? target : "uz";
  const cleanTexts = texts.map((t) => String(t || ""));
  if (normalizedTarget === "uz") {
    return res.json({ translations: cleanTexts });
  }
  if (GOOGLE_TRANSLATE_API_KEY) {
    try {
      const translations = await googleTranslateBatch(cleanTexts, normalizedTarget);
      return res.json({ translations });
    } catch (error) {
      console.error("Google translate error:", error?.message || error);
    }
  }
  try {
    const translations = await libreTranslateBatch(cleanTexts, normalizedTarget);
    return res.json({ translations });
  } catch (error) {
    console.error("LibreTranslate error:", error?.message || error);
    return res.json({ translations: cleanTexts });
  }
});

app.get("/api/users", auth, allow("admin"), async (_, res) => res.json(await User.find().select("-passwordHash")));
app.patch("/api/users/:id", auth, allow("admin"), async (req, res) => {
  const fullName = String(req.body.fullName || "").trim();
  if (!fullName) return res.status(400).json({ message: "Foydalanuvchi nomi bo'sh bo'lmasin" });
  const user = await User.findByIdAndUpdate(req.params.id, { fullName }, { new: true }).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
  res.json(user);
});
app.put("/api/users/:id/teacher-approval", auth, allow("admin"), async (req, res) => {
  const nextRole = req.body.role === "teacher" ? "teacher" : "user";
  const nextStatus = nextRole === "teacher" ? "approved" : "rejected";
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { teacherApproval: nextStatus, role: nextRole },
    { new: true }
  );
  res.json(user);
});

app.get("/api/health", (_, res) => res.json({ ok: true }));

const seed = async () => {
  const count = await Category.countDocuments();
  if (!count) {
    await Category.insertMany(
      Array.from({ length: 11 }, (_, i) => `${i + 1}-sinf`).map((name) => ({ name }))
    );
  }
  // Default admin (LOGIN/PAROL): maktab23 / mnalyb45m
  // login inputi frontda "email" fieldiga yuboriladi (username sifatida).
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const existingAdmin = await User.findOne({ email: ADMIN_LOGIN });
  if (!existingAdmin) {
    await User.create({
      fullName: "Maktab23",
      email: ADMIN_LOGIN,
      passwordHash: adminHash,
      role: "admin",
      teacherApproval: "approved",
    });
  } else {
    // password'ni yangilab qo'yamiz (development uchun qulay)
    existingAdmin.passwordHash = adminHash;
    existingAdmin.role = "admin";
    existingAdmin.teacherApproval = "approved";
    await existingAdmin.save();
  }

  if (!(await Banner.countDocuments())) {
    await Banner.insertMany([
      { title: "Maktabimiz 50 yilligi", description: "Hamid Olimjon nomli 23-IDUMning 1972-2022 yillardagi tarixiy yo'li." },
      { title: "Ingliz tiliga ixtisoslashgan maktab", description: "2020-2021 o'quv yilidan boshlab ingliz tili yo'nalishida ixtisoslashgan." },
    ]);
  }

  if (!(await Faq.countDocuments())) {
    await Faq.insertMany([
      { question: "Maktab qachon tashkil etilgan?", answer: "Maktab 1972-yilda tashkil etilgan." },
      { question: "2022-yil holatiga ko'ra o'quvchilar soni qancha?", answer: "1445 nafar o'quvchi." },
      { question: "50 yilda nechta bitiruvchi yetishib chiqqan?", answer: "Jami 3367 nafar bitiruvchi." },
      { question: "Medal sohiblari statistikasi qanday?", answer: "48 nafar oltin medal, 5 nafar kumush medal, 87 nafar imtiyozli shahodatnoma." },
    ]);
  }

  if (!(await Teacher.countDocuments())) {
    await Teacher.insertMany([
      {
        firstName: "Istat",
        lastName: "Imamova",
        middleName: "Raximovna",
        subject: "Direktor",
        description: "2012-yildan hozirgacha maktab direktori, infratuzilma va ta'lim sifatini rivojlantirgan.",
      },
      {
        firstName: "Nigina",
        lastName: "Soliyeva",
        middleName: "Jamoliddinovna",
        subject: "Informatika",
        description: "O'quv-tarbiyaviy ishlar bo'yicha direktor o'rinbosari, ta'lim jarayonida innovatsion yondashuv tarafdori.",
      },
      {
        firstName: "Suxrob",
        lastName: "Sadullayev",
        middleName: "Xayrulloyevich",
        subject: "Tarix",
        description: "Ma'naviy-ma'rifiy ishlar bo'yicha faol, o'quvchilarni olimpiada va tanlovlarga tayyorlaydi.",
      },
    ]);
  }

  if (!(await News.countDocuments())) {
    await News.insertMany([
      {
        title: "23-IDUM 50 yilligi nishonlandi",
        shortText: "Maktabning yarim asrlik tarixi va yutuqlari jamlangan risola taqdim etildi.",
        fullText: "Hamid Olimjon nomli 23-IDUM 1972-yilda tashkil etilgan bo'lib, 2022-yilda 50 yillik yubiley tadbirlari o'tkazildi.",
      },
      {
        title: "Maktab ingliz tiliga ixtisoslashdi",
        shortText: "2020-2021 o'quv yilidan maktab ingliz tiliga ixtisoslashgan davlat umumta'lim maktabi maqomini oldi.",
        fullText: "Ushbu yo'nalish doirasida xorijiy tillar bo'yicha hamkorliklar va zamonaviy metodikalar keng joriy qilindi.",
      },
    ]);
  }

  if (!(await Achievement.countDocuments())) {
    await Achievement.insertMany([
      { name: "Eng namunali maktab", description: "1974-yilda VDNX ko'rgazmasida maktab 'Eng namunali maktab' maqomiga erishgan." },
      { name: "Bitiruvchilar yutug'i", description: "50 yil davomida 3367 bitiruvchi, jumladan 48 oltin va 5 kumush medal sohiblari yetishgan." },
    ]);
  }

  if (!(await Location.countDocuments())) {
    await Location.create({
      address: "Buxoro shahri, Qayum Murtazoev ko'chasi, Hamid Olimjon nomli 23-IDUM",
      phone: "Telefon ma'lumotlari admin tomonidan yangilanadi",
      email: "Email ma'lumotlari admin tomonidan yangilanadi",
      mapEmbedUrl: "",
    });
  }

  // Remove the legacy seeded ad so it no longer appears by default.
  await Ad.deleteMany({
    title: "Sayt yaratuvchisi",
    description: "Sayt yaratuvchisi: Muso. Bog'lanish uchun telegramga o'ting.",
    linkUrl: "https://t.me/muso_0206",
    format: "popup",
    placement: "all-pages",
    isActive: true,
    priority: 100,
  });
};

const backfillI18nContent = async () => {
  const newsList = await News.find();
  for (const row of newsList) {
    let changed = false;
    if (!row.titleI18n?.en || !row.titleI18n?.ru || !row.titleI18n?.uz) {
      row.titleI18n = await buildI18nValue(row.title || "", row.titleI18n || {});
      changed = true;
    }
    if (!row.shortTextI18n?.en || !row.shortTextI18n?.ru || !row.shortTextI18n?.uz) {
      row.shortTextI18n = await buildI18nValue(row.shortText || "", row.shortTextI18n || {});
      changed = true;
    }
    if (!row.fullTextI18n?.en || !row.fullTextI18n?.ru || !row.fullTextI18n?.uz) {
      row.fullTextI18n = await buildI18nValue(row.fullText || "", row.fullTextI18n || {});
      changed = true;
    }
    if (changed) await row.save();
  }

  const achievements = await Achievement.find();
  for (const row of achievements) {
    let changed = false;
    if (!row.nameI18n?.en || !row.nameI18n?.ru || !row.nameI18n?.uz) {
      row.nameI18n = await buildI18nValue(row.name || "", row.nameI18n || {});
      changed = true;
    }
    if (!row.descriptionI18n?.en || !row.descriptionI18n?.ru || !row.descriptionI18n?.uz) {
      row.descriptionI18n = await buildI18nValue(row.description || "", row.descriptionI18n || {});
      changed = true;
    }
    if (changed) await row.save();
  }

  const teachers = await Teacher.find();
  for (const row of teachers) {
    let changed = false;
    if (!row.subjectI18n?.en || !row.subjectI18n?.ru || !row.subjectI18n?.uz) {
      row.subjectI18n = await buildI18nValue(row.subject || "", row.subjectI18n || {});
      changed = true;
    }
    if (!row.descriptionI18n?.en || !row.descriptionI18n?.ru || !row.descriptionI18n?.uz) {
      row.descriptionI18n = await buildI18nValue(row.description || "", row.descriptionI18n || {});
      changed = true;
    }
    if (changed) await row.save();
  }
};

const startServer = async () => {
  let memoryMongo = null;
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 7000 });
    console.log("MongoDB ulandi:", MONGO_URI);
  } catch (e) {
    console.error("Mongo ulanish xatosi:", e.message);
    console.log("Mongo topilmadi, vaqtinchalik in-memory Mongo ishga tushirilmoqda...");
    memoryMongo = await MongoMemoryServer.create();
    const memoryUri = memoryMongo.getUri();
    await mongoose.connect(memoryUri, { serverSelectionTimeoutMS: 7000 });
    console.log("In-memory Mongo ishga tushdi");
  }

  await seed();
  await backfillI18nContent();
  app.listen(PORT, '0.0.0.0', () => console.log(`Server ${PORT} portda ishga tushdi`));

  const shutdown = async () => {
    try {
      await mongoose.connection.close();
    } catch {
      /* ignore */
    }
    if (memoryMongo) {
      try {
        await memoryMongo.stop();
      } catch {
        /* ignore */
      }
    }
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer().catch((e) => {
  console.error("Server ishga tushmadi:", e.message);
  process.exit(1);
});
