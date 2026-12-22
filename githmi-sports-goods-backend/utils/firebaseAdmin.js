const admin = require("firebase-admin");

if (!admin.apps.length) {
  try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      let serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

      try {
        serviceAccountJson = JSON.parse(serviceAccountJson);
      } catch {
        let inString = false;
        let escaped = false;
        let normalizedJson = "";

        for (const character of process.env.FIREBASE_SERVICE_ACCOUNT) {
          if (character === "\n" || character === "\r") {
            if (inString) {
              normalizedJson += "\\n";
            } else if (character === "\n") {
              normalizedJson += character;
            }
            continue;
          }

          normalizedJson += character;

          if (character === '"' && !escaped) {
            inString = !inString;
          }

          if (character === "\\" && !escaped) {
            escaped = true;
          } else {
            escaped = false;
          }
        }

        serviceAccountJson = JSON.parse(normalizedJson);
      }

      const serviceAccount =
        typeof serviceAccountJson === "string"
          ? JSON.parse(serviceAccountJson)
          : serviceAccountJson;
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log("Firebase Admin initialized via FIREBASE_SERVICE_ACCOUNT env var.");
    } else {
      // Try resolving it dynamically to avoid Vercel build/bundle issues when missing
      const fs = require('fs');
      const path = require('path');
      const serviceAccountPath = path.resolve(__dirname, '../service-account.json');
      if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        console.log("Firebase Admin initialized using service-account.json.");
      } else {
        console.warn("Firebase Admin not initialized: No service account found.");
      }
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error.message);
  }
}

module.exports = admin;
