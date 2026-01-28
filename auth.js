// Demo credentials
const VALID_CREDENTIALS = {
    username: 'admin',
    password: 'Password123!',
    email: 'admin@example.com'
};

// Session timeout (10 minutes)
const SESSION_TIMEOUT = 10 * 60 * 1000;
let sessionTimer;

// ===== SIGN IN PAGE =====
document.addEventListener('DOMContentLoaded', () => {
    const signinForm = document.getElementById('signinForm');
    const signupForm = document.getElementById('signupForm');
    const logoutBtn = document.getElementById('logoutBtn');

    if (signinForm) {
        initSignIn();
    } else if (signupForm) {
        initSignUp();
    } else if (logoutBtn) {
        initDashboard();
    }
});

function initSignIn() {
    const form = document.getElementById('signinForm');
    const togglePassword = document.getElementById('togglePassword');
    
    form.addEventListener('submit', handleSignIn);
    if (togglePassword) togglePassword.addEventListener('click', togglePasswordVisibility);
}

function handleSignIn(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    clearMessages();
    
    if (!username || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    if (validateCredentials(username, password)) {
        showSuccess('Sign in successful! Redirecting...');
        storeSession(username, rememberMe);
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } else {
        showError('Invalid username or password');
    }
}

function validateCredentials(username, password) {
    // Check demo credentials
    if ((username === VALID_CREDENTIALS.username || username === VALID_CREDENTIALS.email) &&
        password === VALID_CREDENTIALS.password) {
        return true;
    }
    
    // Check registered users
    const users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    for (let user of users) {
        if ((username === user.username || username === user.email) && 
            password === user.password) {
            return true;
        }
    }
    
    return false;
}

function storeSession(username, rememberMe) {
    const sessionData = {
        username: username,
        loginTime: new Date().getTime(),
        rememberMe: rememberMe,
        sessionId: generateSessionId()
    };
    
    if (rememberMe) {
        localStorage.setItem('userSession', JSON.stringify(sessionData));
        localStorage.setItem('sessionExpiry', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).getTime());
    } else {
        sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    }
}

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('signupPassword') || document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.innerHTML = '<span class="eye-icon">🙈</span>';
    } else {
        passwordInput.type = 'password';
        toggleBtn.innerHTML = '<span class="eye-icon">👁️</span>';
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    if (successDiv) {
        successDiv.textContent = message;
        successDiv.classList.add('show');
    }
}

function clearMessages() {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    if (errorDiv) errorDiv.classList.remove('show');
    if (successDiv) successDiv.classList.remove('show');
}

// ===== SIGN UP PAGE =====
function initSignUp() {
    const form = document.getElementById('signupForm');
    const passwordInput = document.getElementById('signupPassword');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    
    form.addEventListener('submit', handleSignUp);
    if (togglePassword) togglePassword.addEventListener('click', () => togglePasswordInput('signupPassword'));
    if (toggleConfirmPassword) toggleConfirmPassword.addEventListener('click', () => togglePasswordInput('confirmPassword'));
    
    if (passwordInput) passwordInput.addEventListener('input', checkPasswordStrength);
    
    const emailInput = document.getElementById('email');
    const usernameInput = document.getElementById('signupUsername');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (emailInput) emailInput.addEventListener('blur', validateEmail);
    if (usernameInput) usernameInput.addEventListener('blur', validateUsername);
    if (confirmPasswordInput) confirmPasswordInput.addEventListener('input', validatePasswordMatch);
}

function handleSignUp(e) {
    e.preventDefault();
    
    const fullname = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;
    
    clearMessages();
    
    if (!fullname || !email || !username || !password || !confirmPassword) {
        showError('Please fill in all fields');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError('Invalid email format');
        return;
    }
    
    if (!isValidUsername(username)) {
        showError('Username must be 3-20 characters (letters, numbers, underscores)');
        return;
    }
    
    if (!isValidPassword(password)) {
        showError('Password must meet all requirements');
        return;
    }
    
    if (password !== confirmPassword) {
        showError('Passwords do not match');
        return;
    }
    
    if (!terms) {
        showError('You must agree to Terms and Conditions');
        return;
    }
    
    if (userExists(email, username)) {
        showError('Email or username already exists');
        return;
    }
    
    createAccount(fullname, email, username, password);
    showSuccess('Account created! Redirecting to sign in...');
    
    setTimeout(() => {
        window.location.href = 'signin.html';
    }, 2000);
}

function checkPasswordStrength() {
    const password = document.getElementById('signupPassword').value;
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    
    const strength = calculatePasswordStrength(password);
    
    strengthBar.classList.remove('weak', 'fair', 'good', 'strong');
    updatePasswordRequirements(password);
    
    if (strength === 'weak') {
        strengthBar.classList.add('weak');
        strengthText.textContent = 'Password strength: Weak';
    } else if (strength === 'fair') {
        strengthBar.classList.add('fair');
        strengthText.textContent = 'Password strength: Fair';
    } else if (strength === 'good') {
        strengthBar.classList.add('good');
        strengthText.textContent = 'Password strength: Good';
    } else if (strength === 'strong') {
        strengthBar.classList.add('strong');
        strengthText.textContent = 'Password strength: Strong';
    }
}

function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength++;
    
    if (strength <= 1) return 'weak';
    if (strength <= 2) return 'fair';
    if (strength <= 4) return 'good';
    return 'strong';
}

function updatePasswordRequirements(password) {
    const requirements = {
        'req-length': password.length >= 8,
        'req-uppercase': /[A-Z]/.test(password),
        'req-lowercase': /[a-z]/.test(password),
        'req-number': /[0-9]/.test(password),
        'req-special': /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    Object.keys(requirements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            if (requirements[id]) {
                element.classList.add('met');
            } else {
                element.classList.remove('met');
            }
        }
    });
}

function isValidPassword(password) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])[a-zA-Z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/;
    return passwordRegex.test(password);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
}

function validateEmail() {
    const email = document.getElementById('email').value.trim();
    const emailError = document.getElementById('emailError');
    
    if (!email) {
        emailError.textContent = '';
        return;
    }
    
    if (!isValidEmail(email)) {
        emailError.textContent = 'Invalid email format';
    } else if (userExists(email)) {
        emailError.textContent = 'Email already registered';
    } else {
        emailError.textContent = '';
    }
}

function validateUsername() {
    const username = document.getElementById('signupUsername').value.trim();
    const usernameError = document.getElementById('usernameError');
    
    if (!username) {
        usernameError.textContent = '';
        return;
    }
    
    if (!isValidUsername(username)) {
        usernameError.textContent = 'Username must be 3-20 characters (letters, numbers, underscores)';
    } else if (userExists(null, username)) {
        usernameError.textContent = 'Username already taken';
    } else {
        usernameError.textContent = '';
    }
}

function validatePasswordMatch() {
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmError = document.getElementById('confirmError');
    
    if (!confirmPassword) {
        confirmError.textContent = '';
        return;
    }
    
    if (password !== confirmPassword) {
        confirmError.textContent = 'Passwords do not match';
    } else {
        confirmError.textContent = '';
    }
}

function togglePasswordInput(fieldId) {
    const input = document.getElementById(fieldId);
    const toggleBtn = document.getElementById(fieldId === 'signupPassword' ? 'togglePassword' : 'toggleConfirmPassword');
    
    if (input.type === 'password') {
        input.type = 'text';
        toggleBtn.innerHTML = '<span class="eye-icon">🙈</span>';
    } else {
        input.type = 'password';
        toggleBtn.innerHTML = '<span class="eye-icon">👁️</span>';
    }
}

function userExists(email, username) {
    const users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    
    if (email && users.some(u => u.email === email)) return true;
    if (username && users.some(u => u.username === username)) return true;
    if (email && email === VALID_CREDENTIALS.email) return true;
    if (username && username === VALID_CREDENTIALS.username) return true;
    
    return false;
}

function createAccount(fullname, email, username, password) {
    const users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    users.push({
        fullname: fullname,
        email: email,
        username: username,
        password: password,
        createdAt: new Date().toISOString()
    });
    localStorage.setItem('registeredUsers', JSON.stringify(users));
}

function generateSessionId() {
    return 'session_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
}

// ===== DASHBOARD PAGE =====
function initDashboard() {
    if (!isUserSignedIn()) {
        window.location.href = 'signin.html';
        return;
    }
    
    displayUserInfo();
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    
    setupSessionTimeout();
}

function isUserSignedIn() {
    let sessionData = JSON.parse(sessionStorage.getItem('userSession'));
    
    if (!sessionData) {
        const stored = localStorage.getItem('userSession');
        if (stored) {
            const expiry = localStorage.getItem('sessionExpiry');
            if (new Date().getTime() < expiry) {
                sessionData = JSON.parse(stored);
            } else {
                localStorage.removeItem('userSession');
                localStorage.removeItem('sessionExpiry');
                return false;
            }
        } else {
            return false;
        }
    }
    
    return true;
}

function displayUserInfo() {
    let sessionData = JSON.parse(sessionStorage.getItem('userSession'));
    if (!sessionData) {
        sessionData = JSON.parse(localStorage.getItem('userSession'));
    }
    
    if (sessionData) {
        const userNameElement = document.getElementById('userName');
        if (userNameElement) {
            userNameElement.textContent = sessionData.username;
        }
    }
}

function handleLogout() {
    sessionStorage.removeItem('userSession');
    localStorage.removeItem('userSession');
    localStorage.removeItem('sessionExpiry');
    
    if (sessionTimer) clearTimeout(sessionTimer);
    
    window.location.href = 'signin.html';
}

function setupSessionTimeout() {
    document.addEventListener('mousedown', resetSessionTimeout);
    document.addEventListener('keydown', resetSessionTimeout);
    resetSessionTimeout();
}

function resetSessionTimeout() {
    if (sessionTimer) clearTimeout(sessionTimer);
    
    sessionTimer = setTimeout(() => {
        alert('Your session has expired. Please sign in again.');
        handleLogout();
    }, SESSION_TIMEOUT);
}
