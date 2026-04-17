const admin = require('firebase-admin');

const initFirebase = () => {
    try {
        if (admin.apps.length > 0) return admin;

        const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

        if (!serviceAccountJson) {
            console.warn('[FIREBASE] ⚠️ FIREBASE_SERVICE_ACCOUNT_JSON not found in env. Push notifications will be disabled.');
            return null;
        }

        let serviceAccount;
        try {
            // Attempt to parse if it's a JSON string
            serviceAccount = JSON.parse(serviceAccountJson);
        } catch (e) {
            console.error('[FIREBASE] ❌ Invalid FIREBASE_SERVICE_ACCOUNT_JSON format. Expected JSON string.');
            return null;
        }

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });

        console.log('[FIREBASE] ✅ Firebase Admin SDK initialized successfully.');
        return admin;
    } catch (error) {
        console.error('[FIREBASE] ❌ Error initializing Firebase:', error.message);
        return null;
    }
};

module.exports = {
    admin,
    initFirebase
};
