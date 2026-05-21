/**
 * FIREBASE CONFIGURATION — Monte Universo
 * Inicializa o Firebase App, Firestore e Storage uma única vez.
 * Expõe window.db e window.storage para uso em script.js e admin.html.
 */
(function () {
    const firebaseConfig = window.firebaseConfig || {
        apiKey:            "",
        authDomain:        "",
        projectId:         "",
        storageBucket:     "",
        messagingSenderId: "",
        appId:             "",
        measurementId:     ""
    };

    // Expõe config para compatibilidade com código legado
    window.firebaseConfig = firebaseConfig;

    // Inicializa apenas se os SDKs compat estiverem carregados
    if (!window.firebase) {
        console.warn("⚠️ Firebase SDK não carregado ainda — será inicializado pelo script principal.");
        return;
    }

    try {
        // Evita double-init
        if (!window.firebase.apps || window.firebase.apps.length === 0) {
            window.firebase.initializeApp(firebaseConfig);
        }
        // Expõe globalmente para uso imediato
        window.db      = window.firebase.firestore();
        window.storage = window.firebase.storage();
        console.log("🔥 Firebase inicializado — Firestore & Storage prontos.");
    } catch (e) {
        console.error("❌ Erro ao inicializar Firebase:", e);
    }
})();
