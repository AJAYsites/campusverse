import { firebaseConfig, isFirebaseConfigured }
from "./firebase-config.js";// Replace the placeholder values with your Firebase project's Web App config.
// Never paste private service-account keys or passwords into this file.
export const firebaseConfig = {
  apiKey: "AIzaSyCh-GzIl_bL-yaXJxI1pffl_fWKveijcfM",
  authDomain: "campusverse-6dade.firebaseapp.com",
  projectId: "campusverse-6dade",
  appId: "1:1045394030264:web:ea8109ee797fb2be1a3e4d"
};
export const isFirebaseConfigured =
  !firebaseConfig.apiKey.startsWith("AIzaSyCh-GzIl_bL-yaXJxI1pffl_fWKveijcfM") &&
  !firebaseConfig.projectId.startsWith("campusverse-6dade") &&
  !firebaseConfig.appId.startsWith("1:1045394030264:web:ea8109ee797fb2be1a3e4d");
