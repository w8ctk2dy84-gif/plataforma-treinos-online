// Estado da aplicação
let appState = {
    user: null,
    isPaid: false,
    currentPlan: null,
    planExpiry: null,
    questionnnaireCompleted: false,
    workoutsCompleted: 0
};

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', function() {
    initApp();
    setupEventListeners();
});

// Inicialização
function initApp() {
    // Verificar se usuário está logado
    const savedUser = localStorage.getItem('tropaCunhaUser');
    if (savedUser) {
        appState.user = JSON.parse(savedUser);
        showUserDashboard();
    } else {
        showAuthSection();
    }
}

// Setup de Event Listeners
function setupEventListeners() {
    // Login
    document.getElementById('loginBtn').addEventListener('click', () => openModal('loginModal'));
    document.getElementById('signupBtn').addEventListener('click', () => openModal('signupModal'));

    // Forms
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    document.getElementById('questionnaireForm').addEventListener('submit', handleQuestionnaire);

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Modals
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
}

// ========== AUTENTICAÇÃO ==========

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    // Simular login (em produção seria com Supabase)
    if (email && password) {
        const user = {
            id: Date.now(),
            name: email.split('@')[0],
            email: email,
            createdAt: new Date().toISOString()
        };

        appState.user = user;
        localStorage.setItem('tropaCunhaUser', JSON.stringify(user));

        closeModal('loginModal');
        showUserDashboard();
        showNotification('Login realizado com sucesso!');
    }
}

function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const phone = document.getElementById('signupPhone').value;
    const password = document.getElementById('signupPassword').value;
    const password2 = document.getElementById('signupPassword2').value;

    if (password !== password2) {
        showError('signupError', 'As senhas não conferem');
        return;
    }

    const user = {
        id: Date.now(),
        name: name,
        email: email,
        phone: phone,
        createdAt: new Date().toISOString()
    };

    appState.user = user;
    localStorage.setItem('tropaCunhaUser', JSON.stringify(user));

    closeModal('signupModal');
    showPlans();
    showNotification('Conta criada com sucesso!');
}

function logout() {
    appState.user = null;
    localStorage.removeItem('tropaCunhaUser');
    location.reload();
}

// ========== INTERFACE ==========

function showAuthSection() {
    document.getElementById('userSection').style.display = 'none';
    document.getElementById('authSection').style.display = 'flex';
    document.getElementById('dashboardSection').style.display = 'none';
}

function showUserDashboard() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('userSection').style.display = 'flex';
    document.getElementById('userName').textContent = appState.user.name;
    document.getElementById('dashboardSection').style.display = 'block';
    document.getElementById('plansSection').style.display = 'none';

    // Carregar dados do usuário
    loadUserData();
}

function showPlans() {
    document.getElementById('plansSection').style.display = 'block';
    window.scrollTo(0, document.getElementById('plansSection').offsetTop - 100);
}

function loadUserData() {
    // Carregar dados do usuário do localStorage ou Supabase
    const savedPlan = localStorage.getItem('tropaCunhaPlan');
    if (savedPlan) {
        const plan = JSON.parse(savedPlan);
        appState.currentPlan = plan.name;
        appState.planExpiry = plan.expiry;
        appState.isPaid = true;

        document.getElementById('currentPlan').textContent = `${plan.name} - Válido até ${new Date(plan.expiry).toLocaleDateString('pt-BR')}`;
        document.getElementById('planExpiry').textContent = `Próxima renovação: ${new Date(plan.expiry).toLocaleDateString('pt-BR')}`;
    }

    // Carregar treinos completados
    const completedWorkouts = localStorage.getItem('tropaCunhaCompleted') || '0';
    appState.workoutsCompleted = parseInt(completedWorkouts);
    document.getElementById('workoutsCompleted').textContent = appState.workoutsCompleted;

    // Se não respondeu questionário, mostrar
    const questionnaire = localStorage.getItem('tropaCunhaQuestionnaire');
    if (!questionnaire && appState.isPaid) {
        setTimeout(() => {
            showNotification('Complete sua avaliação física para receber treinos personalizados!');
            document.getElementById('questionnaireSection').style.display = 'block';
        }, 500);
    }
}

// ========== PLANOS E PAGAMENTO ==========

function selectPlan(planKey) {
    if (!appState.user) {
        openModal('loginModal');
        return;
    }

    const plan = PLANS[planKey];

    if (planKey === 'free') {
        activateFreePlan();
        return;
    }

    // Redirecionar para Stripe
    processPayment(planKey, appState.user.email, appState.user.id);
}

function activateFreePlan() {
    const plan = {
        name: 'Gratuito',
        price: 0,
        expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    };

    localStorage.setItem('tropaCunhaPlan', JSON.stringify(plan));
    appState.isPaid = true;
    appState.currentPlan = 'Gratuito';

    showUserDashboard();
    showNotification('Parabéns! Acesso ativado!');
}

// ========== QUESTIONÁRIO ==========

function handleQuestionnaire(e) {
    e.preventDefault();

    const goal = document.getElementById('goal')?.value || document.querySelector('select[name="goal"]').value;
    const daysPerWeek = document.getElementById('days_per_week')?.value || document.querySelector('select[name="days_per_week"]').value;
    const experienceLevel = document.getElementById('experience_level')?.value || document.querySelector('select[name="experience_level"]').value;
    const injuries = document.getElementById('injuries')?.value || document.querySelector('textarea[name="injuries"]').value;

    const questionnaire = {
        goal,
        daysPerWeek,
        experienceLevel,
        injuries,
        completedAt: new Date().toISOString()
    };

    // Salvar no localStorage (em produção seria em Supabase)
    localStorage.setItem('tropaCunhaQuestionnaire', JSON.stringify(questionnaire));

    // Gerar treino personalizado
    generatePersonalizedWorkout(questionnaire);

    document.getElementById('questionnaireSection').style.display = 'none';
    showNotification('Avaliação salva! Seu treino foi gerado!');
}

function generatePersonalizedWorkout(questionnaire) {
    // Algoritmo simples de geração de treino
    const workouts = [];

    // Baseado no objetivo
    const exercisesByGoal = {
        muscle_gain: ['Supino Reto', 'Agachamento', 'Rosca Bícepe', 'Crucifixo', 'Leg Press'],
        fat_loss: ['Corrida', 'HIIT', 'Pular Corda', 'Burpees', 'Mountain Climbers'],
        endurance: ['Corrida Longa', 'Natação', 'Ciclismo', 'Remo', 'Dança'],
        general_fitness: ['Supino', 'Agachamento', 'Flexão', 'Prancha', 'Caminhada']
    };

    const exercises = exercisesByGoal[questionnaire.goal] || exercisesByGoal.general_fitness;

    // Criar schedule de treino
    for (let i = 0; i < parseInt(questionnaire.daysPerWeek); i++) {
        workouts.push({
            day: i + 1,
            exercises: exercises.slice(0, 4),
            sets: questionnaire.experienceLevel === 'beginner' ? 3 : 4,
            reps: questionnaire.experienceLevel === 'beginner' ? '12-15' : '8-12',
            restSeconds: 60
        });
    }

    localStorage.setItem('tropaCunhaWorkoutPlan', JSON.stringify(workouts));
}

// ========== TREINOS ==========

function showWorkoutModal() {
    const workoutPlan = localStorage.getItem('tropaCunhaWorkoutPlan');

    if (!workoutPlan) {
        showNotification('Complete a avaliação física primeiro!');
        return;
    }

    const workouts = JSON.parse(workoutPlan);
    const today = new Date().getDay();
    const todayWorkout = workouts[Math.min(today, workouts.length - 1)];

    let content = `<div class="workout-details">`;
    content += `<h3>Dia ${todayWorkout.day} - Treino</h3>`;
    content += `<p><strong>Séries:</strong> ${todayWorkout.sets}</p>`;
    content += `<p><strong>Repetições:</strong> ${todayWorkout.reps}</p>`;
    content += `<p><strong>Descanso:</strong> ${todayWorkout.restSeconds}s</p>`;

    content += `<div class="exercises-list">`;
    todayWorkout.exercises.forEach((exercise, index) => {
        content += `<div class="exercise-item">
            <input type="checkbox" id="ex_${index}">
            <label for="ex_${index}">${exercise}</label>
        </div>`;
    });
    content += `</div>`;

    document.getElementById('workoutContent').innerHTML = content;
    openModal('workoutModal');
}

function completeWorkout() {
    // Marcar treino como completo
    appState.workoutsCompleted++;
    localStorage.setItem('tropaCunhaCompleted', appState.workoutsCompleted.toString());
    document.getElementById('workoutsCompleted').textContent = appState.workoutsCompleted;

    closeModal('workoutModal');
    showNotification('Treino marcado como completo! 🎉');
}

// ========== MODAIS ==========

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleForm(hideModal, showModal) {
    closeModal(hideModal);
    openModal(showModal);
}

// ========== UTILIDADES ==========

function showNotification(message) {
    // Criar notificação simples
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: var(--success, #34a853);
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

// Função para rolar até planos
function showPlans() {
    if (!appState.user) {
        openModal('loginModal');
        return;
    }
    document.getElementById('plansSection').style.display = 'block';
    setTimeout(() => {
        document.getElementById('plansSection').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Log inicial
console.log('🏋️ Tropa do Cunha - App Iniciado');
console.log('Versão: 1.0.0');
