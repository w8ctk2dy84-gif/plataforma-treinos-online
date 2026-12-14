// Estado da aplicação
let appState = {
    user: null,
    isPaid: false,
    currentPlan: null,
    userResponses: {},
    selectedCategory: 'all'
};

// Vídeos disponíveis (estrutura de exemplo)
const videosDatabase = {
    aerobicos: [
        { id: 1, title: 'Treino Aeróbico 20 min', category: 'aerobicos', driveId: 'VIDEO_ID_1', description: 'Treino cardio completo' },
        { id: 2, title: 'HIIT - 30 min', category: 'aerobicos', driveId: 'VIDEO_ID_2', description: 'Alta intensidade' }
    ],
    musculacao: [
        { id: 3, title: 'Peito e Tríceps', category: 'musculacao', driveId: 'VIDEO_ID_3', description: 'Treino completo de peito' },
        { id: 4, title: 'Costas e Bíceps', category: 'musculacao', driveId: 'VIDEO_ID_4', description: 'Desenvolvimento de costas' }
    ],
    yoga: [
        { id: 5, title: 'Yoga Iniciante', category: 'yoga', driveId: 'VIDEO_ID_5', description: 'Perfeito para começar' },
        { id: 6, title: 'Yoga Avançado', category: 'yoga', driveId: 'VIDEO_ID_6', description: 'Poses desafiantes' }
    ],
    danca: [
        { id: 7, title: 'Dança Fitness', category: 'danca', driveId: 'VIDEO_ID_7', description: 'Divertido e calorias' },
        { id: 8, title: 'Dança Latina', category: 'danca', driveId: 'VIDEO_ID_8', description: 'Ritmo e movimento' }
    ],
    'em-casa': [
        { id: 9, title: 'Treino em Casa 20 min', category: 'em-casa', driveId: 'VIDEO_ID_9', description: 'Sem equipamento' },
        { id: 10, title: 'Treino Funcional 30 min', category: 'em-casa', driveId: 'VIDEO_ID_10', description: 'Força e mobilidade' }
    ],
    nutricao: [
        { id: 11, title: 'Nutrição Básica', category: 'nutricao', driveId: 'VIDEO_ID_11', description: 'Fundamentos' },
        { id: 12, title: 'Plano Alimentar', category: 'nutricao', driveId: 'VIDEO_ID_12', description: 'Customizado para você' }
    ]
};

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    // Carregar estado do localStorage
    const savedState = localStorage.getItem('appState');
    if (savedState) {
        appState = JSON.parse(savedState);
    }

    // Verificar autenticação
    checkAuth();

    // Event Listeners
    setupEventListeners();
}

function setupEventListeners() {
    // Login
    document.getElementById('loginBtn').addEventListener('click', openLoginModal);
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Register
    document.getElementById('registerForm').addEventListener('submit', handleRegister);

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Planos
    window.selectPlan = selectPlan;
    window.filterCategory = filterCategory;
    window.openPlayer = openPlayer;
    window.closePlayer = closePlayer;
    window.closeLoginModal = closeLoginModal;
    window.toggleSignupForm = toggleSignupForm;
}

function checkAuth() {
    // Verificar se usuário está autenticado
    const token = localStorage.getItem('userToken');

    if (token) {
        appState.user = JSON.parse(localStorage.getItem('user'));
        showMainContent();
    } else {
        showWelcomeScreen();
    }
}

function showWelcomeScreen() {
    document.getElementById('welcomeScreen').style.display = 'block';
    document.getElementById('mainContent').style.display = 'none';
}

function showMainContent() {
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('mainContent').style.display = 'block';
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'inline-block';
    document.getElementById('userName').textContent = `Olá, ${appState.user.name}!`;
}

function openLoginModal() {
    document.getElementById('loginModal').classList.add('active');
}

function closeLoginModal() {
    document.getElementById('loginModal').classList.remove('active');
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    document.getElementById('signupForm').style.display = 'none';
}

function toggleSignupForm() {
    const form = document.getElementById('signupForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        // Aqui você integraria com Supabase
        // const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        // Para agora, simulamos o login
        const user = {
            id: Math.random(),
            name: email.split('@')[0],
            email: email,
            createdAt: new Date()
        };

        appState.user = user;
        localStorage.setItem('userToken', 'token_' + user.id);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('appState', JSON.stringify(appState));

        closeLoginModal();
        showMainContent();
    } catch (error) {
        alert('Erro no login: ' + error.message);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const plan = document.getElementById('plan').value;

    try {
        // Aqui você integraria com Supabase
        // const { data, error } = await supabase.auth.signUp({ email, password });

        // Para agora, simulamos o registro
        const user = {
            id: Math.random(),
            name: name,
            email: email,
            plan: plan,
            createdAt: new Date()
        };

        appState.user = user;
        appState.currentPlan = plan;

        if (plan !== 'free') {
            // Redirecionar para Stripe
            redirectToStripe(plan);
        } else {
            localStorage.setItem('userToken', 'token_' + user.id);
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('appState', JSON.stringify(appState));
            closeLoginModal();
            showMainContent();
        }
    } catch (error) {
        alert('Erro no registro: ' + error.message);
    }
}

function handleLogout() {
    appState.user = null;
    appState.isPaid = false;
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
    localStorage.setItem('appState', JSON.stringify(appState));
    document.getElementById('loginBtn').style.display = 'inline-block';
    document.getElementById('logoutBtn').style.display = 'none';
    showWelcomeScreen();
}

function selectPlan(planType) {
    alert(`Plano selecionado: ${planType}\n\nRedirecionando para pagamento...`);
    // Integração com Stripe será feita aqui
    if (planType === 'free') {
        appState.isPaid = true;
        appState.currentPlan = 'free';
        showMainContent();
    } else {
        redirectToStripe(planType);
    }
}

function redirectToStripe(planType) {
    // Aqui você integra com Stripe
    console.log('Redirecionando para Stripe para plano:', planType);
    // Exemplo:
    // const stripe = Stripe('sua_chave_publica');
    // stripe.redirectToCheckout({ sessionId: response.sessionId });
}

function filterCategory(category) {
    appState.selectedCategory = category;

    // Atualizar botões
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Renderizar vídeos
    renderVideos();
}

function renderVideos() {
    const grid = document.getElementById('videosGrid');
    grid.innerHTML = '';

    let videos = [];
    if (appState.selectedCategory === 'all') {
        videos = Object.values(videosDatabase).flat();
    } else {
        videos = videosDatabase[appState.selectedCategory] || [];
    }

    videos.forEach(video => {
        const card = document.createElement('div');
        card.className = 'video-card';
        card.onclick = () => openPlayer(video);
        card.innerHTML = `
            <div class="video-thumbnail">🎥</div>
            <div class="video-info">
                <h3>${video.title}</h3>
                <p>${video.description}</p>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openPlayer(video) {
    const modal = document.getElementById('playerModal');
    document.getElementById('videoTitle').textContent = video.title;
    document.getElementById('videoDescription').textContent = video.description;

    // Construir URL do Google Drive para embed
    const iframeUrl = `https://drive.google.com/file/d/${video.driveId}/preview`;
    document.getElementById('videoFrame').src = iframeUrl;

    modal.classList.add('active');
}

function closePlayer() {
    document.getElementById('playerModal').classList.remove('active');
    document.getElementById('videoFrame').src = '';
}

// Fechar modal ao clicar fora
window.addEventListener('click', function(event) {
    const modal = document.getElementById('playerModal');
    if (event.target === modal) {
        closePlayer();
    }
});

// Salvar estado periodicamente
setInterval(() => {
    localStorage.setItem('appState', JSON.stringify(appState));
}, 5000);
