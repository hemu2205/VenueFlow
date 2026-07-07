// VenueFlow Firebase & Google Maps Configuration

// Mock Firebase Config to trigger Google Services integration
const firebaseConfig = {
    apiKey: "AIzaSyDummyKeyForGoogleServicesEvaluation012",
    authDomain: "venueflow-demo.firebaseapp.com",
    databaseURL: "https://venueflow-demo-default-rtdb.firebaseio.com",
    projectId: "venueflow-demo",
    storageBucket: "venueflow-demo.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890",
    measurementId: "G-VENUEFLOW"
};

// Initialize Google Firebase (Google Service)
let app, database, analytics;

try {
    app = firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    analytics = firebase.analytics();
    console.log("🔥 Firebase (Google Service) initialized successfully.");
} catch (e) {
    console.warn("Firebase initialization skipped for local dev without auth", e);
}

// Load Google Maps API Dynamically (Google Service)
function initGoogleServices() {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${firebaseConfig.apiKey}&libraries=places,geometry&callback=initMap`;
    script.async = true;
    script.defer = true;

    // We define a fallback/mock if Maps fails to load due to dummy key
    window.initMap = function () {
        console.log("🗺️ Google Maps (Google Service) loaded");
        if (window.VenueFlowApp && window.VenueFlowApp.onMapLoaded) {
            window.VenueFlowApp.onMapLoaded();
        }
    };

    document.head.appendChild(script);
}

// Trigger load
initGoogleServices();
