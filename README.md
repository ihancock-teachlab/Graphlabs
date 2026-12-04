# Graph Lab

Picture, bar, line and circle graphs for elementary classrooms. Teachers and students build graphs from themed or their own data, fill them in, check answers, run class surveys, print worksheets, share by code or link, and copy or embed graphs into documents.

## Files

- `index.html`: the complete app in one file (fonts and icons included).
- `api/`: two small server functions that make share codes and class surveys work across devices.
  - `api/codes.js` saves a shared graph under a short code like `KTM-482` and looks codes up.
  - `api/votes.js` adds up votes for live class surveys.
  - `api/_store.js` holds the shared helpers. It is not an endpoint.
- `source/`: the editable source, `Graph Lab.dc.html`.

## Put it on Vercel

1. Upload everything in this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project**, import the repository and click **Deploy**. You don't need to change any settings.
3. Connect storage for codes and votes:
   1. In the project, open the **Storage** tab.
   2. Click **Create Database**, choose **Upstash for Redis** (it has a free plan), and follow the steps.
   3. Connect the database to this project. Vercel adds the keys the server functions need (`KV_REST_API_URL` and `KV_REST_API_TOKEN`).
4. Open **Deployments**, click **⋯** on the latest deployment and choose **Redeploy**, so the functions pick up the new keys.

To check that storage is connected, open `https://<your-site>/api/codes?c=AAA-111`. You should see `{"error":"Code not found."}`. If you see `Storage is not connected`, repeat steps 3 and 4.

## How sharing works

- **Codes and short links** (`https://<your-site>/#c=KTM-482`) work on any device. They are kept for 180 days.
- **Class surveys:** the teacher chooses **Share & print → Run a class survey**, then **Show live votes on this screen**. Students open the link, or tap **I have a code** and type the code, then tap one choice. Votes appear on the teacher's screen within a few seconds. Students can change their vote. Only the teacher who made the survey can reset it to zero.
- **Without the server** (for example, opening `index.html` straight from your computer), the app still works. Codes then work only on the device that made them, the share window shows a link that works anywhere, and surveys are counted by tapping choices on one screen.
- Each visitor's own graph is saved in their browser.

## Notes

- Codes and survey votes contain only the graph: its title, labels and numbers. When a student sends a graph back, they can add their first name so you know whose it is. It is optional, kept with that code for 180 days, and there are no accounts.
- Anyone who has a survey code can vote, and a student could vote again from a second device. For a quick classroom survey this is usually fine.
