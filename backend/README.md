# Backend (Node.js + Express)

## Endpoints

- `GET /api/health`
- `POST /api/contact`

## Contact payload

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "country_code": "+234",
  "telephone": "8012345678",
  "subject": "I'd like to start a project",
  "message": "I need a data + web app build.",
  "sourcePage": "index.html",
  "sourceContext": "contact_form"
}
```

## Run locally

1. Copy `.env.example` to `.env`
2. Install dependencies:
   - `npm install`
3. Start server:
   - `npm run dev`

Default port is `4000`.

## Notes

- Submissions are appended to `backend/data/contact-submissions.jsonl`
- Rate limiting is enabled on `POST /api/contact`
- CORS is restricted using `FRONTEND_ORIGINS`
- Optional SMTP email forwarding is available when `SEND_EMAIL=true`
