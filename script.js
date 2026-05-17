// Cardápio com 9 itens
const MENU_ITEMS = [
    { id: 1, name: "Baião de Dois", description: "Arroz, feijão verde, queijo coalho e carne de sol desfiada.", price: 32.90 },
    { id: 2, name: "Acarajé", description: "Feijão fradinho, vatapá, camarão e caruru.", price: 15.90 },
    { id: 3, name: "Moqueca", description: "Peixe, camarão, leite de coco e azeite de dendê.", price: 58.90 },
    { id: 4, name: "Carne de Sol", description: "Acompanha mandioca, arroz e vinagrete.", price: 45.90 },
    { id: 5, name: "Cuscuz", description: "Cuscuz nordestino com manteiga da terra.", price: 12.90 },
    { id: 6, name: "Tapioca", description: "Tapioca recheada com coco e leite condensado.", price: 9.90 },
    { id: 7, name: "Vatapá", description: "Prato cremoso com pão, leite de coco, amendoim e camarão.", price: 24.90 },
    { id: 8, name: "Refrigerante", description: "Coca-Cola, Guaraná ou Fanta, 350ml.", price: 6.90 },
    { id: 9, name: "Cerveja", description: "Cerveja gelada, 600ml.", price: 12.90 }
];

// Banco de usuários
let users = [
    { username: "gabriel", password: "1234", name: "Gabriel" }
];

let currentUser = null;
let selectedFranchise = null;
let cart = [];
let currentPoints = 0;

function loadUsers() {
    const stored = localStorage.getItem('raizes_users');
    if (stored) {
        users = JSON.parse(stored);
    } else {
        saveUsers();
    }
}

function saveUsers() {
    localStorage.setItem('raizes_users', JSON.stringify(users));
}

function saveCurrentUser() {
    if (currentUser) {
        localStorage.setItem('raizes_current_user', JSON.stringify({
            username: currentUser.username,
            name: currentUser.name
        }));
    } else {
        localStorage.removeItem('raizes_current_user');
    }
}

function loadCurrentUser() {
    const stored = localStorage.getItem('raizes_current_user');
    if (stored) {
        const userData = JSON.parse(stored);
        const found = users.find(u => u.username === userData.username);
        if (found) {
            currentUser = found;
            selectedFranchise = localStorage.getItem('raizes_franchise');
            currentPoints = 0;
            updateUserInterface();
            loadCart();
            if (selectedFranchise) showPage('menu');
            else showPage('franchise');
            return true;
        }
    }
    return false;
}

function calculatePoints(total) {
    return Math.floor(total / 10);
}

function updatePointsDisplay() {
    document.getElementById('pointsSpan').innerText = currentPoints;
    if (document.getElementById('cartPointsInfo')) {
        const total = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
        const newPoints = calculatePoints(total);
        document.getElementById('cartPointsInfo').innerHTML = `
            <i class="fas fa-star"></i> Você ganhará ${newPoints} pontos nesta compra!<br>
            <small>Total de pontos na sessão: ${currentPoints + newPoints} pontos</small>
        `;
    }
}

function updateUserInterface() {
    if (currentUser) {
        document.getElementById('userInfoArea').style.display = "flex";
        document.getElementById('userNameSpan').innerText = currentUser.name;
        updatePointsDisplay();
        document.getElementById('loginNavBtn').style.display = "none";
    } else {
        document.getElementById('userInfoArea').style.display = "none";
        document.getElementById('loginNavBtn').style.display = "block";
    }
}

function addToCart(productId) {
    const item = MENU_ITEMS.find(i => i.id === productId);
    if (!item) return;
    const existing = cart.find(i => i.id === productId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }
    saveCart();
}

function saveCart() {
    localStorage.setItem('raizes_cart', JSON.stringify(cart));
    updateCartUI();
}

function loadCart() {
    const stored = localStorage.getItem('raizes_cart');
    if (stored) cart = JSON.parse(stored);
    else cart = [];
    updateCartUI();
}

function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').innerText = totalItems;
    renderCartSidebar();
}

function renderCartSidebar() {
    const cartItemsList = document.getElementById('cartItemsList');
    const cartTotalDiv = document.getElementById('cartTotal');
    if (!cartItemsList) return;

    if (cart.length === 0) {
        cartItemsList.innerHTML = '<div style="text-align:center; padding:2rem;">Carrinho vazio 😢</div>';
        cartTotalDiv.innerText = 'Total: R$ 0,00';
        return;
    }

    let html = '';
    let total = 0;
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        html += `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong><br>
                    R$ ${item.price.toFixed(2)}
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <button class="qty-btn" data-id="${item.id}" data-op="dec">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" data-id="${item.id}" data-op="inc">+</button>
                    <button class="qty-btn" data-id="${item.id}" data-op="remove" style="background:#ff6b6b;">🗑️</button>
                </div>
                <div>R$ ${subtotal.toFixed(2)}</div>
            </div>
        `;
    });
    cartItemsList.innerHTML = html;
    cartTotalDiv.innerText = `Total: R$ ${total.toFixed(2)}`;

    const newPoints = calculatePoints(total);
    document.getElementById('cartPointsInfo').innerHTML = `
        <i class="fas fa-star"></i> Você ganhará ${newPoints} pontos nesta compra!<br>
        <small>Total de pontos na sessão: ${currentPoints + newPoints} pontos</small>
    `;

    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            const op = btn.dataset.op;
            const index = cart.findIndex(i => i.id === id);
            if (index === -1) return;
            if (op === 'inc') cart[index].quantity++;
            else if (op === 'dec') {
                if (cart[index].quantity > 1) cart[index].quantity--;
                else cart.splice(index, 1);
            } else if (op === 'remove') cart.splice(index, 1);
            saveCart();
            renderCartSidebar();
            updateCartUI();
        });
    });
}

function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;
    menuGrid.innerHTML = '';
    MENU_ITEMS.forEach(item => {
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML = `
            <div class="card-img">
                <i class="fas fa-utensils"></i>
            </div>
            <div class="card-info">
                <h3>${item.name}</h3>
                <div class="desc">${item.description}</div>
                <div class="price">R$ ${item.price.toFixed(2)}</div>
                <button class="add-btn" data-id="${item.id}">
                    <i class="fas fa-cart-plus"></i> Adicionar
                </button>
            </div>
        `;
        menuGrid.appendChild(card);
    });
    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            addToCart(parseInt(btn.dataset.id));
        });
    });
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
    if (pageId === 'login') document.getElementById('loginPage').classList.add('active-page');
    if (pageId === 'franchise') document.getElementById('franchisePage').classList.add('active-page');
    if (pageId === 'menu') document.getElementById('menuPage').classList.add('active-page');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const pg = btn.getAttribute('data-page');
        if (pg === pageId) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    if (pageId === 'menu' && !selectedFranchise) {
        alert("Por favor, selecione uma unidade da franquia primeiro!");
        showPage('franchise');
    }
}

function initFranchiseSelection() {
    const cards = document.querySelectorAll('.franchise-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedFranchise = card.getAttribute('data-franchise');
        });
    });

    document.getElementById('confirmFranchiseBtn').addEventListener('click', () => {
        if (!selectedFranchise) {
            alert("Por favor, selecione uma unidade!");
            return;
        }
        localStorage.setItem('raizes_franchise', selectedFranchise);
        showPage('menu');
    });
}

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const lgpdChecked = document.getElementById('lgpdCheckbox').checked;
    const errorDiv = document.getElementById('loginError');

    if (!lgpdChecked) {
        errorDiv.textContent = 'Você precisa aceitar a LGPD para continuar!';
        return;
    }

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        currentPoints = 0;
        saveCurrentUser();
        updateUserInterface();
        loadCart();
        showPage('franchise');
        errorDiv.textContent = '';
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        document.getElementById('lgpdCheckbox').checked = false;
    } else {
        errorDiv.textContent = 'Usuário ou senha inválidos!';
    }
});

const lgpdInfoModal = document.getElementById('lgpdInfoModal');
document.getElementById('lgpdLink').addEventListener('click', (e) => {
    e.preventDefault();
    lgpdInfoModal.style.display = 'flex';
});

document.getElementById('closeLgpdInfoBtn').addEventListener('click', () => {
    lgpdInfoModal.style.display = 'none';
});

const createAccountModal = document.getElementById('createAccountModal');

document.getElementById('createAccountBtn').addEventListener('click', () => {
    createAccountModal.style.display = 'flex';
    document.getElementById('createAccountError').textContent = '';
    document.getElementById('newUsername').value = '';
    document.getElementById('newName').value = '';
    document.getElementById('newPassword').value = '';
});

document.getElementById('confirmCreateAccountBtn').addEventListener('click', () => {
    const newUsername = document.getElementById('newUsername').value.trim();
    const newName = document.getElementById('newName').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const errorDiv = document.getElementById('createAccountError');

    if (!newUsername || !newName || !newPassword) {
        errorDiv.textContent = 'Preencha todos os campos!';
        return;
    }

    if (newPassword.length < 4) {
        errorDiv.textContent = 'A senha deve ter no mínimo 4 caracteres!';
        return;
    }

    if (users.find(u => u.username === newUsername)) {
        errorDiv.textContent = 'Usuário já existe! Escolha outro nome.';
        return;
    }

    const newUser = {
        username: newUsername,
        password: newPassword,
        name: newName
    };

    users.push(newUser);
    saveUsers();
    createAccountModal.style.display = 'none';
    alert(`Conta criada com sucesso! Faça login com ${newUsername}`);
});

document.getElementById('cancelCreateAccountBtn').addEventListener('click', () => {
    createAccountModal.style.display = 'none';
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm("Deseja realmente sair?")) {
        currentUser = null;
        selectedFranchise = null;
        currentPoints = 0;
        cart = [];
        saveCart();
        localStorage.removeItem('raizes_current_user');
        localStorage.removeItem('raizes_franchise');
        updateUserInterface();
        showPage('login');
        alert("Você saiu do sistema.");
    }
});

document.getElementById('cartIcon').addEventListener('click', () => {
    if (!currentUser) {
        alert("Faça login primeiro!");
        showPage('login');
        return;
    }
    document.getElementById('cartOverlay').style.display = 'flex';
    renderCartSidebar();
});

document.getElementById('closeCartBtn').addEventListener('click', () => {
    document.getElementById('cartOverlay').style.display = 'none';
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
    document.getElementById('cartOverlay').style.display = 'none';
    if (cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }
    document.getElementById('paymentModal').style.display = 'flex';
});

document.getElementById('cartOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('cartOverlay')) {
        document.getElementById('cartOverlay').style.display = 'none';
    }
});

document.getElementById('confirmPaymentBtn').addEventListener('click', () => {
    const total = cart.reduce((s, i) => s + (i.price * i.quantity), 0);
    const newPoints = calculatePoints(total);

    document.getElementById('loadingOverlay').style.display = 'flex';
    setTimeout(() => {
        currentPoints += newPoints;
        updatePointsDisplay();
        alert(`✅ Pedido finalizado com sucesso!\n\nUnidade: ${selectedFranchise}\nTotal: R$ ${total.toFixed(2)}\nPontos ganhos: ${newPoints}\nTotal de pontos na sessão: ${currentPoints}\n\nObrigado pela preferência!`);
        cart = [];
        saveCart();
        updateCartUI();
        renderCartSidebar();
        document.getElementById('paymentModal').style.display = 'none';
        document.getElementById('loadingOverlay').style.display = 'none';
    }, 1500);
});

document.getElementById('cancelPaymentBtn').addEventListener('click', () => {
    document.getElementById('paymentModal').style.display = 'none';
});

function setupNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.getAttribute('data-page');
            if (page === 'login') {
                if (currentUser) {
                    alert("Você já está logado!");
                    return;
                }
                showPage('login');
            } else if (page === 'franchise' || page === 'menu') {
                if (!currentUser) {
                    alert("Faça login primeiro!");
                    showPage('login');
                    return;
                }
                showPage(page);
            }
        });
    });
}

function init() {
    loadUsers();
    renderMenu();
    initFranchiseSelection();
    setupNavigation();

    if (!loadCurrentUser()) {
        showPage('login');
    }
}

init();