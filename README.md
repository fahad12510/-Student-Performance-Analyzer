# Student Performance Analyzer

A responsive student analytics dashboard that uses a trained Scikit-learn Linear Regression model exported from Google Colab to estimate a student's writing exam score.

## Features
- Dataset summary cards and charts
- Student information form with input validation
- JavaScript prediction using trained model coefficients stored in JSON
- Performance categories: Needs Improvement, Average, Good and Excellent
- Responsive layout for desktop and mobile
- No model training in the browser

## Technologies
Python, Pandas, Scikit-learn, Google Colab, HTML, CSS, JavaScript, Chart.js and GitHub Pages.

## Folder structure
```text
Student-Performance-Analyzer/
├── index.html
├── style.css
├── script.js
├── README.md
└── model/
    ├── model.json
    └── dashboard_stats.json
```

## Setup

1. Train the model in Google Colab using the project notebook/code instructions.
2. Download `model.json` and `dashboard_stats.json` from Colab.
3. Put both downloaded files inside the `model/` folder. Replace any old copies.
4. Open this folder in VS Code.
5. Run it using the VS Code **Live Server** extension (right-click `index.html` → Open with Live Server).

Do not open `index.html` directly using `file://`. Browsers block local `fetch()` requests in that mode. Use a local HTTP server.

## Model details
- Algorithm: Linear Regression
- Prediction target: `writing score`
- Input features: gender, race/ethnicity, parental level of education, lunch, test preparation course, math score and reading score.
- Categorical features are one-hot encoded in Colab.
- The JSON export stores the intercept, coefficients, feature metadata, category information and performance category thresholds.
- The browser applies the trained coefficients; it does not train a model.

## Dashboard data
`model/dashboard_stats.json` contains aggregate statistics calculated from the cleaned dataset. It is separate from the trained model JSON and original CSV.

## Screenshots
Add screenshots of your dashboard here after running the project.

## GitHub Pages deployment
1. Push the project to a GitHub repository.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, select **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site. Your URL will be shown in Settings → Pages.

## Privacy
Do not upload private student records, credentials, API keys or personal information. The sample Kaggle dataset is public; the dashboard statistics are aggregate values.

## Troubleshooting
- **Model unavailable:** confirm `model/model.json` exists and is valid JSON.
- **Dashboard stats unavailable:** confirm `model/dashboard_stats.json` exists.
- **Failed to fetch:** use Live Server or another local HTTP server, not `file://`.
- **Charts missing:** check your internet connection because Chart.js is loaded from a CDN.
