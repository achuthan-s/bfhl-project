# BFHL Full Stack Challenge

## 🗂 Project Structure
```
bfhl-project/
├── api/
│   ├── index.js       ← Express API (POST /bfhl)
│   ├── package.json
│   └── vercel.json    ← Vercel deploy config
└── frontend/
    └── index.html     ← Single-page frontend
```

---

## ⚙️ Step 1 — Update Your Identity

Open `api/index.js` and replace lines 8–10:

```js
const USER_ID = "yourname_ddmmyyyy";       // e.g. "janedoe_01012002"
const EMAIL_ID = "yourname@srmist.edu.in"; // your college email
const COLLEGE_ROLL = "RA2111003010001";    // your roll number
```

---

## 🚀 Step 2 — Deploy the API to Vercel (free)

1. Push the `api/` folder to a **public GitHub repo**
2. Go to [vercel.com](https://vercel.com) → New Project → Import that repo
3. Set Root Directory to `api`
4. Deploy → you'll get a URL like `https://bfhl-api-xyz.vercel.app`

**Alternatively — deploy to Render:**
1. Push to GitHub
2. [render.com](https://render.com) → New Web Service → Connect repo
3. Build command: `npm install` | Start command: `node index.js`

---

## 🌐 Step 3 — Deploy the Frontend

**Option A — Vercel (separate project):**
- Push `frontend/` to GitHub (or same repo)
- Import on Vercel, set root to `frontend/`

**Option B — Netlify:**
- Drag & drop the `frontend/` folder at [netlify.com/drop](https://app.netlify.com/drop)
- Done in 10 seconds!

**Option C — GitHub Pages:**
- Push `frontend/index.html` to a repo
- Settings → Pages → Deploy from branch

---

## 🔗 Step 4 — Update API URL in Frontend

In `frontend/index.html`, the user can type the API URL in the text field at the top.
Or hardcode it by changing the default value:
```html
<input ... value="https://YOUR-API-URL.vercel.app/bfhl" />
```

---

## 🧪 Test the API locally

```bash
cd api
npm install
npm start
# Server on http://localhost:3001

# Test in another terminal:
curl -X POST http://localhost:3001/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","X->Y","Y->Z","Z->X","hello","1->2"]}'
```

---

## 📋 Submission Checklist

- [ ] Identity fields updated (user_id, email, roll number)
- [ ] API deployed and responding at `<your-url>/bfhl`
- [ ] CORS enabled (already done — `app.use(cors())`)
- [ ] Frontend deployed with API URL set correctly
- [ ] Code pushed to a public GitHub repo
- [ ] API responds in < 3 seconds for 50 nodes ✓

---

## 📦 Dependencies

```json
"express": "^4.18.2",
"cors": "^2.8.5"
```
