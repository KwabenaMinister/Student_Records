# Student Records (Netlify)

No separate database needed: Netlify stores the data for you (Netlify Blobs).

## Deploy (about 5 minutes)
1. Create a free GitHub account if needed, make a new repository, and upload everything in this folder (keep the folder structure).
2. Go to netlify.com, sign up, then Add new site > Import an existing project > GitHub > pick the repository. Leave the build settings as they are and deploy.
   Do NOT use Netlify's drag-and-drop upload: it does not run the server function.
3. In the site: Site configuration > Environment variables > Add variable:
   Key: APP_PASSWORD   Value: a strong password only the teacher knows.
4. Deploys > Trigger deploy > Deploy site (so the password takes effect).
5. Open the site link on phone and laptop, sign in once on each. Add it to the phone's home screen for an app-like icon.

## How it behaves
- Changes save instantly and each device refreshes every few seconds, so phone and laptop stay in sync.
- Each score is saved as a small change, so entering marks on two devices at once never overwrites the other.
- If the internet drops, changes wait on the device and are saved when it returns. The pill at the bottom right shows the status.
- Wrong password 8 times locks sign-in for 15 minutes.
- "Download backup" on the home page saves everything as a file; download one at the end of each term. "Restore backup" reads that file back and adds the classes as new copies, so nothing existing is ever overwritten.
- Two students with the same name are allowed: the app asks before adding a repeated name.
