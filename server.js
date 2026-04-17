const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const UPLOADS_DIR = path.join(ROOT, "uploads");

const USERS_FILE = path.join(DATA_DIR, "users.json");
const MATERIALS_FILE = path.join(DATA_DIR, "materials.json");
const SYLLABUS_FILE = path.join(DATA_DIR, "syllabus.json");
const QUIZ_BANK_FILE = path.join(DATA_DIR, "quiz-bank.json");
const ATTEMPTS_FILE = path.join(DATA_DIR, "quiz-attempts.json");

ensureStorage();

const server = http.createServer(async (req, res) => {
  try {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = decodeURIComponent(requestUrl.pathname);

    if (pathname.startsWith("/api/")) {
      await handleApi(req, res, requestUrl);
      return;
    }

    if (pathname.startsWith("/uploads/")) {
      serveFile(res, path.join(ROOT, pathname), getMimeType(pathname));
      return;
    }

    const safePath = pathname === "/" ? "index.html" : pathname.slice(1);
    serveFile(res, path.join(PUBLIC_DIR, safePath), getMimeType(safePath));
  } catch (error) {
    sendJson(res, 500, {
      error: "Server error",
      details: error.message
    });
  }
});

server.listen(PORT, () => {
  console.log(`COA Study Portal running at http://localhost:${PORT}`);
});

async function handleApi(req, res, requestUrl) {
  const pathname = requestUrl.pathname;

  if (req.method === "GET" && pathname === "/api/config") {
    sendJson(res, 200, {
      appName: "ComputerArch Study Portal",
      googleMode: "gmail-address-demo",
      note: "This project currently validates Gmail addresses. Real Google OAuth can be added later using Google Cloud credentials."
    });
    return;
  }

  if (req.method === "POST" && pathname === "/api/login") {
    const body = await readJsonBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();

    if (!email.endsWith("@gmail.com")) {
      sendJson(res, 400, { error: "Please use a Gmail address." });
      return;
    }

    if (!name) {
      sendJson(res, 400, { error: "Please enter your name." });
      return;
    }

    const users = readJsonFile(USERS_FILE, []);
    let user = users.find((entry) => entry.email === email);

    if (!user) {
      user = {
        id: crypto.randomUUID(),
        name,
        email,
        createdAt: new Date().toISOString()
      };
      users.push(user);
    } else {
      user.name = name;
      user.lastLoginAt = new Date().toISOString();
    }

    writeJsonFile(USERS_FILE, users);
    sendJson(res, 200, { user });
    return;
  }

  if (req.method === "GET" && pathname === "/api/materials") {
    const materials = readJsonFile(MATERIALS_FILE, []);
    sendJson(res, 200, materials);
    return;
  }

  if (req.method === "POST" && pathname === "/api/materials/upload") {
    const contentType = req.headers["content-type"] || "";
    if (!contentType.includes("multipart/form-data")) {
      sendJson(res, 400, { error: "Upload must use multipart/form-data." });
      return;
    }

    const upload = await parseMultipart(req, contentType);
    const title = String(upload.fields.title || "").trim();
    const category = String(upload.fields.category || "General").trim();
    const uploadedBy = String(upload.fields.uploadedBy || "Admin").trim();
    const file = upload.file;

    if (!title || !file) {
      sendJson(res, 400, { error: "Title and file are required." });
      return;
    }

    const safeName = `${Date.now()}-${sanitizeFileName(file.filename)}`;
    const filePath = path.join(UPLOADS_DIR, safeName);
    fs.writeFileSync(filePath, file.content);

    const materials = readJsonFile(MATERIALS_FILE, []);
    const newMaterial = {
      id: crypto.randomUUID(),
      title,
      category,
      uploadedBy,
      originalName: file.filename,
      fileName: safeName,
      downloadUrl: `/uploads/${safeName}`,
      uploadedAt: new Date().toISOString()
    };

    materials.unshift(newMaterial);
    writeJsonFile(MATERIALS_FILE, materials);
    sendJson(res, 201, newMaterial);
    return;
  }

  if (req.method === "GET" && pathname === "/api/syllabus") {
    sendJson(res, 200, readJsonFile(SYLLABUS_FILE, []));
    return;
  }

  if (req.method === "GET" && pathname === "/api/quiz") {
    const email = String(requestUrl.searchParams.get("email") || "").trim().toLowerCase();
    if (!email) {
      sendJson(res, 400, { error: "Email is required." });
      return;
    }

    const questionCount = 10;
    const quizBank = readJsonFile(QUIZ_BANK_FILE, []);
    const attempts = readJsonFile(ATTEMPTS_FILE, {});
    const userAttempt = attempts[email] || { seenQuestionIds: [] };
    const unseen = quizBank.filter((q) => !userAttempt.seenQuestionIds.includes(q.id));
    const source = unseen.length >= questionCount ? unseen : shuffle([...quizBank]);
    const selected = shuffle([...source]).slice(0, Math.min(questionCount, quizBank.length));

    const payload = selected.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options
    }));

    sendJson(res, 200, payload);
    return;
  }

  if (req.method === "POST" && pathname === "/api/quiz/submit") {
    const body = await readJsonBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    const answers = Array.isArray(body.answers) ? body.answers : [];
    const quizBank = readJsonFile(QUIZ_BANK_FILE, []);

    if (!email) {
      sendJson(res, 400, { error: "Email is required." });
      return;
    }

    const answerMap = new Map(answers.map((item) => [item.questionId, item.answer]));
    let score = 0;
    const answeredQuestionIds = [];

    for (const question of quizBank) {
      if (!answerMap.has(question.id)) continue;
      answeredQuestionIds.push(question.id);
      if (answerMap.get(question.id) === question.answer) {
        score += 1;
      }
    }

    const attempts = readJsonFile(ATTEMPTS_FILE, {});
    const existing = attempts[email] || {
      seenQuestionIds: [],
      history: []
    };

    existing.seenQuestionIds = Array.from(
      new Set([...existing.seenQuestionIds, ...answeredQuestionIds])
    );
    existing.history.unshift({
      submittedAt: new Date().toISOString(),
      score,
      total: answers.length
    });

    attempts[email] = existing;
    writeJsonFile(ATTEMPTS_FILE, attempts);

    sendJson(res, 200, {
      score,
      total: answers.length,
      history: existing.history.slice(0, 5)
    });
    return;
  }

  sendJson(res, 404, { error: "Not found" });
}

function ensureStorage() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(USERS_FILE)) writeJsonFile(USERS_FILE, []);
  if (!fs.existsSync(MATERIALS_FILE)) writeJsonFile(MATERIALS_FILE, []);
  if (!fs.existsSync(ATTEMPTS_FILE)) writeJsonFile(ATTEMPTS_FILE, {});

  if (!fs.existsSync(SYLLABUS_FILE)) {
    writeJsonFile(SYLLABUS_FILE, [
      {
        unit: "Unit 1",
        title: "Introduction to Computer Architecture",
        topics: [
          "Basic computer organization",
          "Performance metrics",
          "Functional units of a computer"
        ]
      },
      {
        unit: "Unit 2",
        title: "Binary Systems and Arithmetic",
        topics: [
          "Binary, octal, decimal, hexadecimal conversions",
          "Signed numbers and complements",
          "Binary arithmetic and overflow"
        ]
      },
      {
        unit: "Unit 3",
        title: "Microprocessor Fundamentals",
        topics: [
          "8086 architecture",
          "Registers and flags",
          "Addressing modes"
        ]
      },
      {
        unit: "Unit 4",
        title: "Memory and I/O",
        topics: [
          "Memory hierarchy",
          "Cache basics",
          "I/O organization"
        ]
      },
      {
        unit: "Unit 5",
        title: "Pipelining and Control",
        topics: [
          "Instruction cycle",
          "Pipelining concepts",
          "Control unit basics"
        ]
      }
    ]);
  }

  if (!fs.existsSync(QUIZ_BANK_FILE)) {
    writeJsonFile(QUIZ_BANK_FILE, [
      { id: "q1", question: "Which unit performs arithmetic and logic operations?", options: ["ALU", "CU", "Cache", "Bus"], answer: "ALU" },
      { id: "q2", question: "Which number system uses base 2?", options: ["Decimal", "Binary", "Octal", "Hexadecimal"], answer: "Binary" },
      { id: "q3", question: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Program Unit", "Central Program Utility", "Control Process Unit"], answer: "Central Processing Unit" },
      { id: "q4", question: "Which memory is fastest?", options: ["Hard Disk", "RAM", "Registers", "DVD"], answer: "Registers" },
      { id: "q5", question: "What is the full form of CU?", options: ["Control Unit", "Cache Unit", "Central Unit", "Core Unit"], answer: "Control Unit" },
      { id: "q6", question: "8086 is a type of:", options: ["Compiler", "Microprocessor", "Printer", "Network"], answer: "Microprocessor" },
      { id: "q7", question: "Which of these is volatile memory?", options: ["ROM", "SSD", "RAM", "DVD"], answer: "RAM" },
      { id: "q8", question: "Pipelining improves:", options: ["Throughput", "Screen size", "Storage space", "File names"], answer: "Throughput" },
      { id: "q9", question: "Cache memory is placed between:", options: ["CPU and main memory", "Keyboard and monitor", "ALU and register only", "Hard disk and printer"], answer: "CPU and main memory" },
      { id: "q10", question: "Binary addition of 1 + 1 is:", options: ["0", "1", "10", "11"], answer: "10" },
      { id: "q11", question: "Which component stores the current instruction?", options: ["Instruction Register", "Stack Pointer", "Accumulator", "Cache"], answer: "Instruction Register" },
      { id: "q12", question: "ROM is mainly used for:", options: ["Temporary storage", "Permanent firmware storage", "Cooling the CPU", "Increasing bandwidth"], answer: "Permanent firmware storage" },
      { id: "q13", question: "The brain of the computer is:", options: ["Monitor", "CPU", "Keyboard", "Mouse"], answer: "CPU" },
      { id: "q14", question: "Hexadecimal uses how many symbols?", options: ["2", "8", "10", "16"], answer: "16" },
      { id: "q15", question: "Which bus carries memory addresses?", options: ["Address bus", "Data bus", "Control bus", "System fan"], answer: "Address bus" },
      { id: "q16", question: "An instruction pipeline hazard can occur due to:", options: ["Resource conflicts", "Wallpaper size", "Mouse clicks", "Sound volume"], answer: "Resource conflicts" },
      { id: "q17", question: "The smallest storage element inside CPU is:", options: ["Register", "Hard disk", "Tape", "DVD"], answer: "Register" },
      { id: "q18", question: "Which of these is a secondary storage device?", options: ["Cache", "Hard Disk", "Register", "RAM"], answer: "Hard Disk" },
      { id: "q19", question: "What does I/O stand for?", options: ["Input/Output", "Internal/Outer", "Input/Online", "Instruction/Object"], answer: "Input/Output" },
      { id: "q20", question: "Two's complement is commonly used to represent:", options: ["Characters", "Negative numbers", "Images", "Web pages"], answer: "Negative numbers" }
    ]);
  }
}

function readJsonFile(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, value) {
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
}

function serveFile(res, filePath, contentType) {
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath)) {
    sendJson(res, 404, { error: "File not found" });
    return;
  }

  res.writeHead(200, { "Content-Type": contentType });
  fs.createReadStream(filePath).pipe(res);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function parseMultipart(req, contentType) {
  return new Promise((resolve, reject) => {
    const boundaryMatch = contentType.match(/boundary=(.*)$/);
    if (!boundaryMatch) {
      reject(new Error("Boundary not found."));
      return;
    }

    const boundary = `--${boundaryMatch[1]}`;
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        const buffer = Buffer.concat(chunks);
        const raw = buffer.toString("binary");
        const parts = raw.split(boundary).filter((part) => {
          return part.trim() && part.trim() !== "--";
        });

        const result = { fields: {}, file: null };

        for (const part of parts) {
          const [headerBlock, bodyBlock] = part.split("\r\n\r\n");
          if (!headerBlock || !bodyBlock) continue;

          const nameMatch = headerBlock.match(/name="([^"]+)"/);
          if (!nameMatch) continue;
          const fieldName = nameMatch[1];
          const fileNameMatch = headerBlock.match(/filename="([^"]*)"/);
          const bodyContent = bodyBlock.replace(/\r\n--?$/, "").replace(/\r\n$/, "");

          if (fileNameMatch && fileNameMatch[1]) {
            result.file = {
              filename: fileNameMatch[1],
              content: Buffer.from(bodyContent, "binary")
            };
          } else {
            result.fields[fieldName] = bodyContent;
          }
        }

        resolve(result);
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function getMimeType(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".zip": "application/zip"
  };

  return map[ext] || "application/octet-stream";
}
