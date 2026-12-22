# Conscia · AI-powered shopping companion

**How do customers feel about a product, and how does it score on the issues you care about?** Conscia shows review sentiment alongside four indicators covering environmental impact, labor rights, animal welfare, and corporate governance.

Live Website - https://consciashop.netlify.app/

[Quick start](#quick-start) · [How scoring works](#how-scoring-works) · [API reference](#api-reference) · [Troubleshooting](#troubleshooting)

## Explore a product

1. **Find a product.** Search by name or browse a category. The catalog lists products by public sentiment, highest first.
2. **Look beyond the overall score.** Open a product to see its four ethical indicators. A well-reviewed product can still have a low environmental score.
3. **Generate an ethical snapshot.** Ask for a short interpretation of the product data, or use the shopping assistant to ask a follow-up question.
4. **Add a review.** Share your experience, see how the sentiment score changes, and revisit your submissions in **My Reviews**.

The ethical indicators come from the catalog. Customer reviews update public sentiment separately. Treat AI-generated summaries as interpretations of the available data, not independent certifications.

## Architecture

```mermaid
flowchart TD
    UI["React dashboard"] -->|Sign in| Auth["Firebase Authentication"]
    UI -->|Firebase ID token| API["Express API · 5000"]
    API -->|Verify token| Auth
    API -->|Products, users and reviews| DB[("Cloud Firestore")]
    API -->|Score a review| ML["Flask · 5001"]
    API -->|Chat, snapshots and fallback scoring| AI["Gemini"]
```

The React client uses Axios to attach a Firebase ID token to requests. Express verifies the token before accessing Firestore. The catalog uses cursor pagination, and the API caches a lightweight search index for ten minutes.

## How scoring works

The [Python sentiment analyzer](backend/sentiment_analyzer.py) converts VADER and transformer predictions to a common 0–100 scale. It then combines them in two steps.

| Step | Calculation | Example |
| --- | --- | --- |
| Score the review | 40% VADER + 60% transformer | 70 × 0.4 + 90 × 0.6 = **82** |
| Update public sentiment | 70% existing score + 30% review score | 60 × 0.7 + 82 × 0.3 = **66.6** |

In this example, the review raises public sentiment by **6.6 points**. Each new review uses the last stored score, so recent reviews carry more weight. The Python service clamps the result to 0–100 and rounds it to two decimal places. If the service is unavailable, Express attempts a separate Gemini-based calculation.

## Quick start

These commands use Windows PowerShell. Start each terminal in the repository root. You will need Git, Node.js with npm, Python with pip, and a Firebase project. A Gemini API key enables AI snapshots, chat generation, and fallback scoring.

```powershell
git clone https://github.com/ShreuChaudhari/Conscia-AI-powered-Companion.git
cd Conscia-AI-powered-Companion
```

### 1. Configure Firebase and the application

In the [Firebase console](https://console.firebase.google.com/), register a web app, enable **Email/Password** under Authentication, and create a Cloud Firestore database. Use the same Firebase project for the client and server.

Save the Firebase Admin service account JSON as `backend/serviceAccountKey.json`. For hosted environments, the server also accepts the JSON as a single `FIREBASE_SERVICE_ACCOUNT` environment variable.

Create `backend/.env` and fill in the key if using Gemini.

```dotenv
PORT=5000
CLIENT_URL=http://localhost:3000
GEMINI_API_KEY=
```

Create `frontend/.env` using the values from your Firebase web app configuration.

```dotenv
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=
REACT_APP_FIREBASE_AUTH_DOMAIN=
REACT_APP_FIREBASE_PROJECT_ID=
REACT_APP_FIREBASE_STORAGE_BUCKET=
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=
REACT_APP_FIREBASE_APP_ID=
```

> Keep the service account and Gemini key on the server. The React build exposes every `REACT_APP_*` value to the browser. Keep both environment files and the service account JSON out of Git.

### 2. Load the catalog and start Express

In **Terminal 1**, install the backend dependencies.

```powershell
cd backend
npm ci
```

For a fresh development database, check the Firebase import in [seeder.js](backend/seeder.js) before running it. The [Firebase module](backend/config/firebase.js) exports both names explicitly, so the import should read as follows.

```js
import { admin, db } from './config/firebase.js';
```

Run the seeder once. It reads `backend/data/products_with_scores.csv` and writes to the Firestore `products` collection in batches of 450. **Existing documents with matching product IDs will be overwritten.** Skip this command if your database already contains the catalog.

```powershell
node seeder.js
```

Start the API.

```powershell
node server.js
```

Open [the health endpoint](http://localhost:5000/api/health). A running API returns `{"status":"API is running optimally"}`.

### 3. Start the sentiment service

In **Terminal 2**, install the packages needed for review scoring. The training scripts have additional dependencies listed in [requirements.txt](backend/requirements.txt).

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install Flask Flask-Cors nltk numpy transformers torch
.\.venv\Scripts\python.exe -m flask --app server:app run --host 127.0.0.1 --port 5001
```

The first startup downloads the VADER lexicon and a transformer model. Use the Flask command above because running `python server.py` directly selects port 5000, which Express already uses.

### 4. Start the dashboard

In **Terminal 3**, run the React development server.

```powershell
cd frontend
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000), create an account, and search for a product. Open its details and select **Generate Snapshot** to check the Gemini integration.

## API reference

The Express base URL is `http://localhost:5000/api`. All routes below except `GET /health` require the header `Authorization: Bearer <Firebase ID token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Check API availability |
| POST | `/auth/sync` | Sync the authenticated user's profile |
| GET | `/products` | Browse by `category`, `cursor`, and `limit` (default 50) |
| GET | `/products/search?q=coffee` | Search product names |
| GET | `/products/:id` | Retrieve a product |
| GET | `/products/:id/ethical-snapshot` | Generate an ethical snapshot |
| POST | `/products/:id/reviews` | Submit a review with `{"reviewText":"Easy to refill."}` |
| GET | `/products/my-reviews` | List the signed-in user's reviews |
| POST | `/chat` | Ask the assistant a question using the `message` field |

### Test sentiment scoring independently

This PowerShell request calls Flask directly without writing a review to Firestore. The response contains a numeric `new_score`.

```powershell
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:5001/api/analyze-sentiment' -ContentType 'application/json' -Body '{"base_score":60,"review":"Easy to refill and very durable."}'
```

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Firebase initialization fails | Check the service account path or the JSON in `FIREBASE_SERVICE_ACCOUNT`. |
| The catalog is empty | Confirm the seeder populated `products` in the same project used by the API. |
| Only category filters fail | Check the Express logs for a Firestore index creation link. The query filters by `category` and sorts by `public_sentiment_score` descending. |
| Product requests return 401 | Sign in again and confirm that both Firebase configurations point to the same project. |
| Reviews trigger fallback scoring | Check that Flask is listening on port 5001 and the model download completed. |
| Snapshots fail | Check the backend Gemini key, model availability, and API quota. Restart Express after editing its environment file. |

## Chrome extension

The [Manifest V3 extension](frontend/extension) is a prototype. Its popup still calls the older `/api/product-analysis` endpoint and omits the Firebase token required by the current API. Use the React dashboard for the complete shopping workflow.

## Author
Shreya Chaudhari 
