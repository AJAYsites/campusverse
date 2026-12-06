
export const firebaseConfig = {
  apiKey: "AIzaSyCh-GzIl_bL-yaXJxI1pffl_fWKveijcfM",
  authDomain: "campusverse-6dade.firebaseapp.com",
  projectId: "campusverse-6dade",
  appId: "1:1045394030264:web:ea8109ee797fb2be1a3e4d"
};

export const isFirebaseConfigured =
  Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
  ) &&
  !firebaseConfig.apiKey.startsWith("AIzaSyCh-GzIl_bL-yaXJxI1pffl_fWKveijcfM") &&
  !firebaseConfig.appId.startsWith("1:1045394030264:web:ea8109ee797fb2be1a3e4d");
