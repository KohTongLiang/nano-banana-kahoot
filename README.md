# Run Locally

## Environmental Variables

This project makes use of Firebase and Gemini API. Ensure that you have the following variables set in a .env file before attempting to run the project.


```bash
VITE_GEMINI_API_KEY=
VITE_API_KEY=
VITE_AUTH_DOMAIN=
VITE_PROJECT_ID=
VITE_STORAGE_BUCKET=
VITE_MESSENGING_SENDER_ID=
VITE_APP_ID=
VITE_MEASUREMENT_ID=
```


## Installation of dependencies 

**Prerequisites:**  Node.js

1. Install dependencies:
   `yarn`
2. Set the `GEMINI_API_KEY` in [.env.local](.env) to your Gemini API key
3. Run the app:
   `yarn run dev`

yarn was used during development, however, npm can be used as well. Its up to developer preference.