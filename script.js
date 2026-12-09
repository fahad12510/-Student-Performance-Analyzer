const MODEL_URL = "model/model.json";
const STATS_URL = "model/dashboard_stats.json";

let trainedModel = null;
let scoresChart = null;
let genderChart = null;

const $ = (id) => document.getElementById(id);

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status})`);
  return response.json();
}

function setModelStatus(message, ready = false) {
  const el = $("model-status");
  el.textContent = message;
  el.style.background = ready ? "#e7f7ef" : "#fff2d9";
  el.style.color = ready ? "#12835d" : "#a46a13";
}

async function initializeApp() {
  try {
    trainedModel = await loadJson(MODEL_URL);
    validateModel(trainedModel);
    setModelStatus("Trained model ready", true);
  } catch (error) {
    setModelStatus("Model file unavailable");
    $("form-error").textContent = "Model could not be loaded. Add the model.json exported from Colab to the model folder, then refresh. " + error.message;
  }

  try {
    const stats = await loadJson(STATS_URL);
    renderDashboard(stats);
    $("data-status").textContent = "Statistics loaded";
  } catch (error) {
    $("data-status").textContent = "Dashboard statistics unavailable";
    console.warn(error.message);
  }
}

function validateModel(data) {
  if (!data || !Number.isFinite(data.intercept) ||
      !Array.isArray(data.coefficients) ||
      !Array.isArray(data.feature_metadata) ||
      data.coefficients.length !== data.feature_metadata.length) {
    throw new Error("The model JSON has an invalid structure. Re-export it using the supplied Colab code.");
  }
}

function renderDashboard(stats) {
  $("total-students").textContent = Number(stats.total_students).toLocaleString();
  $("avg-math").textContent = Number(stats.average_math).toFixed(1);
  $("avg-reading").textContent = Number(stats.average_reading).toFixed(1);
  $("avg-writing").textContent = Number(stats.average_writing).toFixed(1);

  if (window.Chart) {
    if (scoresChart) scoresChart.destroy();
    scoresChart = new Chart($("scores-chart"), {
      type: "bar",
      data: {
        labels: ["Math", "Reading", "Writing"],
        datasets: [{
          label: "Average score",
          data: [stats.average_math, stats.average_reading, stats.average_writing],
          backgroundColor: ["#8ea0ff", "#5875ee", "#273f9d"],
          borderRadius: 7,
          maxBarThickness: 48
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, max: 100, grid: { color: "#eef1f6" } }, x: { grid: { display: false } } }
      }
    });

    const gender = stats.gender_distribution || {};
    if (genderChart) genderChart.destroy();
    genderChart = new Chart($("gender-chart"), {
      type: "doughnut",
      data: {
        labels: Object.keys(gender),
        datasets: [{ data: Object.values(gender), backgroundColor: ["#5875ee", "#aebcff"], borderWidth: 0 }]
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: "70%", plugins: { legend: { position: "bottom", labels: { usePointStyle: true, padding: 18 } } } }
    });
  }
}

function readStudentInput() {
  return {
    "gender": $("gender").value,
    "race/ethnicity": $("race").value,
    "parental level of education": $("parent-education").value,
    "lunch": $("lunch").value,
    "test preparation course": $("preparation").value,
    "math score": Number($("math-score").value),
    "reading score": Number($("reading-score").value)
  };
}

function predictWithJsonModel(student) {
  let prediction = trainedModel.intercept;

  // Coefficients and metadata were exported in the exact sklearn feature order.
  trainedModel.feature_metadata.forEach((feature, index) => {
    let value = 0;
    if (feature.type === "numeric") {
      value = student[feature.column];
    } else if (feature.type === "categorical") {
      // OneHotEncoder(drop="first"): the first category is the baseline.
      value = student[feature.column] === feature.category ? 1 : 0;
    } else {
      throw new Error("Unknown feature type in model.json.");
    }
    prediction += trainedModel.coefficients[index] * value;
  });

  return Math.max(0, Math.min(100, prediction));
}

function performanceCategory(score) {
  if (score < 50) return { label: "Needs Improvement", note: "The estimated score is below 50. More practice may help strengthen performance.", color: "#a46a13", background: "#fff3dc" };
  if (score < 70) return { label: "Average", note: "The estimated score is in the average range.", color: "#4263eb", background: "#edf1ff" };
  if (score < 85) return { label: "Good", note: "The estimated score is in the good range.", color: "#12835d", background: "#e7f7ef" };
  return { label: "Excellent", note: "The estimated score is in the excellent range.", color: "#12835d", background: "#e7f7ef" };
}

$("prediction-form").addEventListener("submit", (event) => {
  event.preventDefault();
  $("form-error").textContent = "";

  if (!trainedModel) {
    $("form-error").textContent = "The trained model is not available. Check model/model.json and refresh the page.";
    return;
  }

  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const student = readStudentInput();
  for (const field of ["math score", "reading score"]) {
    if (!Number.isFinite(student[field]) || student[field] < 0 || student[field] > 100) {
      $("form-error").textContent = "Exam scores must be numbers between 0 and 100.";
      return;
    }
  }

  try {
    const score = predictWithJsonModel(student);
    const category = performanceCategory(score);
    $("result-empty").classList.add("hidden");
    $("result-content").classList.remove("hidden");
    $("predicted-score").textContent = score.toFixed(1);
    $("result-category").textContent = category.label;
    $("result-category").style.color = category.color;
    $("result-category").style.background = category.background;
    $("score-meter").style.width = `${score}%`;
    $("result-note").textContent = category.note;
  } catch (error) {
    $("form-error").textContent = "Prediction failed: " + error.message;
  }
});

initializeApp();
