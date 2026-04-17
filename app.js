const state = {
  user: JSON.parse(localStorage.getItem("coa-user") || "null"),
  quizQuestions: []
};

const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const syllabusList = document.getElementById("syllabus-list");
const quizForm = document.getElementById("quiz-form");
const quizResult = document.getElementById("quiz-result");
const startQuizButton = document.getElementById("start-quiz");
const submitQuizButton = document.getElementById("submit-quiz");
const courseOverview = document.getElementById("course-overview");
const courseObjectives = document.getElementById("course-objectives");
const labExercises = document.getElementById("lab-exercises");
const videoResources = document.getElementById("video-resources");

const courseData = {
  overview: [
    { label: "Course Code", value: "CSE4004" },
    { label: "Course Title", value: "Web Technologies" },
    { label: "Instruction Hours", value: "45" }
  ],
  objectives: [
    "Understand state-of-the-art client-side application development web technologies, architectures, and applications.",
    "Get hands-on experience with full stack development tools and techniques.",
    "Understand JavaScript ES6 features to perform CRUD operations."
  ],
  modules: [
    {
      unit: "Module 1",
      title: "HTML",
      hours: "8 Hours",
      intro: "This module introduces the structure of web pages using HTML5. It covers semantic tags, forms, media, canvas, storage, and other browser features needed to build rich websites.",
      ppt: "/uploads/Module-1_HTML.pptx",
      topics: [
        "HTML5 syntax, attributes, events, SVG, web storage, canvas, audio and video",
        "Geolocation, drag and drop, web workers, fonts, and graphics",
        "Semantic structure and modern web page layout"
      ]
    },
    {
      unit: "Module 2",
      title: "CSS",
      hours: "7 Hours",
      intro: "This module focuses on page presentation using CSS. It explains selectors, colors, typography, spacing, the box model, and the styling foundations needed for attractive interfaces.",
      ppt: "/uploads/Module-2_CSS.pptx",
      topics: [
        "Applying CSS to HTML and understanding style rules",
        "Selectors, properties, values, colors, and backgrounds",
        "Box model, margins, padding, borders, text, and font properties"
      ]
    },
    {
      unit: "Module 3",
      title: "JavaScript & AJAX",
      hours: "6 Hours",
      intro: "This module explains client-side scripting using JavaScript and AJAX. It teaches logic building, DOM manipulation, validation, events, and asynchronous data exchange.",
      ppt: "/uploads/Module-3_JS&Ajax.pptx",
      topics: [
        "Variables, operators, conditions, loops, strings, arrays, objects, events, and functions",
        "DOM manipulation and client-side form validations",
        "AJAX, XML, and JSON"
      ]
    },
    {
      unit: "Module 4",
      title: "MongoDB",
      hours: "8 Hours",
      intro: "This module introduces NoSQL databases through MongoDB. It covers documents, collections, CRUD operations, indexing, aggregation, replication, and scalable data handling.",
      ppt: "/uploads/Module-4_MongoDB%20(1).pptx",
      topics: [
        "NoSQL basics, data types, documents, and nested documents",
        "CRUD basics and database operations in MongoDB",
        "Indexing, aggregation, replication, sharding, and atomic operations"
      ]
    },
    {
      unit: "Module 5",
      title: "ES6 Features",
      hours: "8 Hours",
      intro: "This module introduces modern JavaScript ES6 features that make code shorter, cleaner, and easier to manage. It focuses on scoping, functions, classes, inheritance, and reusable patterns.",
      ppt: "/uploads/Module-5_ES6.pptx",
      topics: [
        "ES5 vs ES6 and scoping with var, let, and const",
        "Arrow functions, default parameters, destructuring, and higher order functions",
        "Classes, constructors, inheritance, and super"
      ]
    },
    {
      unit: "Module 6",
      title: "React JS",
      hours: "8 Hours",
      intro: "This module introduces ReactJS for building component-based user interfaces. It includes JSX, props, state, forms, events, hooks, and routing concepts used in modern front-end development.",
      ppt: "/uploads/Module-6_ReactJS.pptx",
      topics: [
        "JSX, components, rendering, state, and props",
        "Lifecycle, forms, user input, and event handling",
        "React routing, hooks, and state management"
      ]
    }
  ],
  labs: [
    {
      title: "Create patterns using HTML and CSS",
      code: `<div class="pattern-grid">
  <div class="box"></div>
  <div class="box"></div>
  <div class="box"></div>
</div>

<style>
.pattern-grid {
  display: grid;
  grid-template-columns: repeat(3, 80px);
  gap: 10px;
}
.box {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
}
</style>`
    },
    {
      title: "Implement Drag and Drop feature in HTML5",
      code: `<div id="drag" draggable="true">Drag me</div>
<div id="drop">Drop here</div>

<script>
const drag = document.getElementById("drag");
const drop = document.getElementById("drop");

drag.addEventListener("dragstart", (e) => {
  e.dataTransfer.setData("text/plain", "drag-item");
});

drop.addEventListener("dragover", (e) => e.preventDefault());
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  drop.appendChild(drag);
});
</script>`
    },
    {
      title: "Design a Calculator using JavaScript and CSS",
      code: `function calculate() {
  const a = Number(document.getElementById("a").value);
  const b = Number(document.getElementById("b").value);
  const op = document.getElementById("operator").value;
  let result = 0;

  if (op === "+") result = a + b;
  if (op === "-") result = a - b;
  if (op === "*") result = a * b;
  if (op === "/") result = a / b;

  document.getElementById("result").textContent = result;
}`
    },
    {
      title: "Design a 6 x 6 Sudoku solver using DOM",
      code: `const board = Array.from({ length: 6 }, () => Array(6).fill(0));

function renderBoard() {
  const root = document.getElementById("board");
  root.innerHTML = board.map((row) =>
    "<div>" + row.map((cell) => \`<input value="\${cell || ""}" />\`).join("") + "</div>"
  ).join("");
}`
    },
    {
      title: "Design an Income Tax Calculator using JavaScript and CSS",
      code: `function calculateTax(income) {
  if (income <= 250000) return 0;
  if (income <= 500000) return income * 0.05;
  if (income <= 1000000) return income * 0.2;
  return income * 0.3;
}`
    },
    {
      title: "Create a schema in MongoDB and demonstrate CRUD operations",
      code: `db.students.insertOne({ name: "Abhilash", dept: "CSE", cgpa: 8.7 });
db.students.find();
db.students.updateOne({ name: "Abhilash" }, { $set: { cgpa: 9.1 } });
db.students.deleteOne({ name: "Abhilash" });`
    },
    {
      title: "Connect to MongoDB using Java and retrieve results",
      code: `MongoClient client = MongoClients.create("mongodb://localhost:27017");
MongoDatabase db = client.getDatabase("college");
MongoCollection<Document> collection = db.getCollection("students");
collection.find().forEach(doc -> System.out.println(doc.toJson()));`
    },
    {
      title: "Use aggregation pipelines with the zipcode dataset",
      code: `db.zips.aggregate([
  { $match: { city: "BOSTON" } },
  { $group: { _id: "$state" } }
]);`
    },
    {
      title: "Use ES6 features to create a weather information app",
      code: `const getWeather = async (city) => {
  const response = await fetch(\`https://api.openweathermap.org/data/2.5/weather?q=\${city}&appid=YOUR_KEY\`);
  const data = await response.json();
  console.log(data);
};`
    },
    {
      title: "Create React components for counter and table view",
      code: `function Counter() {
  const [count, setCount] = React.useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}`
    },
    {
      title: "Design a BMI calculator using React JS",
      code: `function getBMI(weight, heightCm) {
  return ((weight / (heightCm * heightCm)) * 10000).toFixed(2);
}`
    },
    {
      title: "Deploying React case studies",
      code: `npm run build
# Upload the build folder to Netlify, Vercel, or another hosting platform`
    },
    {
      title: "Create a Node JS EMI calculator",
      code: `function calculateEMI(p, r, n) {
  const monthlyRate = r / 12 / 100;
  return (p * monthlyRate * Math.pow(1 + monthlyRate, n)) /
    (Math.pow(1 + monthlyRate, n) - 1);
}`
    },
    {
      title: "Build a TODO application in Node JS",
      code: `app.get("/tasks", (req, res) => res.json(tasks));
app.post("/tasks", (req, res) => {
  tasks.push(req.body);
  res.json({ message: "Task added" });
});`
    },
    {
      title: "Design a hotel bill screen using Node JS",
      code: `app.post("/bill", (req, res) => {
  const total = req.body.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  res.json({ total });
});`
    }
  ],
  videos: [
    { title: "Module 1 HTML", description: "HTML5 basics, forms, semantic tags, media, storage, and page structure.", url: "https://www.youtube.com/results?search_query=html5+full+course" },
    { title: "Module 2 CSS", description: "CSS selectors, colors, typography, box model, layouts, and responsive design.", url: "https://www.youtube.com/results?search_query=css+full+course" },
    { title: "Module 3 JavaScript and AJAX", description: "DOM, events, validation, AJAX, XML, JSON, and browser scripting.", url: "https://www.youtube.com/results?search_query=javascript+ajax+tutorial" },
    { title: "Module 4 MongoDB", description: "MongoDB basics, CRUD operations, collections, aggregation, and indexing.", url: "https://www.youtube.com/results?search_query=mongodb+crud+tutorial" },
    { title: "Module 5 ES6", description: "Arrow functions, destructuring, classes, promises, and async await.", url: "https://www.youtube.com/results?search_query=es6+javascript+tutorial" },
    { title: "Module 6 React JS", description: "React components, props, state, hooks, routing, and project walkthroughs.", url: "https://www.youtube.com/results?search_query=react+js+full+course" }
  ]
};

boot();

function boot() {
  hydrateUser();
  renderCourseOverview();
  renderObjectives();
  renderSyllabus();
  renderLabs();
  renderVideos();
  loginForm.addEventListener("submit", handleLogin);
  startQuizButton.addEventListener("click", loadQuiz);
  submitQuizButton.addEventListener("click", submitQuiz);
}

function hydrateUser() {
  if (!state.user) return;
  loginStatus.textContent = `Logged in as ${state.user.name} (${state.user.email})`;
  loginStatus.className = "status-text success";
}

async function handleLogin(event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();

  const response = await fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email })
  });

  const result = await response.json();
  if (!response.ok) {
    loginStatus.textContent = result.error || "Login failed.";
    loginStatus.className = "status-text";
    return;
  }

  state.user = result.user;
  localStorage.setItem("coa-user", JSON.stringify(state.user));
  loginStatus.textContent = `Welcome ${state.user.name}. You can now take quizzes and access the course portal.`;
  loginStatus.className = "status-text success";
}

function renderCourseOverview() {
  courseOverview.innerHTML = courseData.overview.map((item) => `
    <article class="info-card">
      <span class="pill-line">${item.label}</span>
      <p>${item.value}</p>
    </article>
  `).join("");
}

function renderObjectives() {
  courseObjectives.innerHTML = courseData.objectives.map((item, index) => `
    <article class="info-card">
      <span class="pill-line">Objective ${index + 1}</span>
      <p>${item}</p>
    </article>
  `).join("");
}

function renderSyllabus() {
  syllabusList.innerHTML = courseData.modules.map((unit) => {
    const topics = unit.topics.map((topic) => `<li>${topic}</li>`).join("");
    return `
      <details class="syllabus-card">
        <summary>
          <div class="syllabus-top">
            <div>
              <span class="pill-line">${unit.hours}</span>
              <h4>${unit.unit}: ${unit.title}</h4>
            </div>
            <span class="syllabus-arrow">+</span>
          </div>
        </summary>
        <p class="module-intro">${unit.intro}</p>
        <ul>${topics}</ul>
        <div class="download-line">
          <a class="btn btn-primary" href="${unit.ppt}" download>Download PPT</a>
        </div>
      </details>
    `;
  }).join("");
}

function renderLabs() {
  labExercises.innerHTML = courseData.labs.map((item, index) => `
    <details class="material-card">
      <summary>
        <h4>Exercise ${index + 1}: ${item.title}</h4>
      </summary>
      <pre class="code-block"><code>${escapeHtml(item.code)}</code></pre>
    </details>
  `).join("");
}

function renderVideos() {
  videoResources.innerHTML = courseData.videos.map((item) => `
    <article class="material-card">
      <h4>${item.title}</h4>
      <p>${item.description}</p>
      <div class="material-actions">
        <a class="btn btn-secondary" href="${item.url}" target="_blank" rel="noreferrer">Watch Videos</a>
      </div>
    </article>
  `).join("");
}

async function loadQuiz() {
  if (!state.user) {
    quizResult.textContent = "Please login first.";
    quizResult.className = "status-text";
    return;
  }

  const response = await fetch(`/api/quiz?email=${encodeURIComponent(state.user.email)}`);
  const questions = await response.json();
  state.quizQuestions = questions;

  quizForm.innerHTML = questions.map((question, index) => `
    <article class="question-card">
      <h4>${index + 1}. ${question.question}</h4>
      <div class="question-options">
        ${question.options.map((option) => `
          <label class="option-row">
            <input type="radio" name="${question.id}" value="${option}">
            <span>${option}</span>
          </label>
        `).join("")}
      </div>
    </article>
  `).join("");

  quizResult.textContent = "Quiz loaded. Answer all questions and submit.";
  quizResult.className = "status-text";
}

async function submitQuiz() {
  if (!state.user || !state.quizQuestions.length) {
    quizResult.textContent = "Load the quiz first.";
    quizResult.className = "status-text";
    return;
  }

  const answers = state.quizQuestions.map((question) => {
    const checked = quizForm.querySelector(`input[name="${question.id}"]:checked`);
    return {
      questionId: question.id,
      answer: checked ? checked.value : ""
    };
  });

  const response = await fetch("/api/quiz/submit", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: state.user.email,
      answers
    })
  });

  const result = await response.json();
  if (!response.ok) {
    quizResult.textContent = result.error || "Could not submit quiz.";
    quizResult.className = "status-text";
    return;
  }

  quizResult.textContent = `Score: ${result.score}/${result.total}. Reattempt to get a different set when available.`;
  quizResult.className = "status-text success";
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
