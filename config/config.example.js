// CONFIGURAÇÃO DE EXEMPLO
// Copie este arquivo como config.js e preencha com suas credenciais

// Supabase Config
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_ANON_KEY = 'sua_chave_anonima_aqui';

// Stripe Config
const STRIPE_PUBLIC_KEY = 'pk_live_sua_chave_publica';
const STRIPE_SECRET_KEY = 'sk_live_sua_chave_secreta'; // Apenas no servidor!

// Google Drive Config
const GOOGLE_DRIVE_FOLDER_ID = 'seu_folder_id_aqui';
const GOOGLE_API_KEY = 'sua_api_key_do_google';

// Firebase Config (alternativa ao Supabase)
const FIREBASE_CONFIG = {
    apiKey: "sua_api_key",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};

// App Config
const APP_CONFIG = {
    appName: 'Tropa do Cunha Fitness',
    apiUrl: 'https://seu-dominio.com/api',
    environment: 'development' // development, staging, production
};

export {
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    STRIPE_PUBLIC_KEY,
    STRIPE_SECRET_KEY,
    GOOGLE_DRIVE_FOLDER_ID,
    GOOGLE_API_KEY,
    FIREBASE_CONFIG,
    APP_CONFIG
};
