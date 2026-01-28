// Forgot Password Page Logic with Verification Code

let currentVerificationCode = null;
let codeExpireTime = null;

document.addEventListener('DOMContentLoaded', () => {
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const verificationCodeForm = document.getElementById('verificationCodeForm');
    const newPasswordForm = document.getElementById('newPasswordForm');
    const backBtn = document.getElementById('backBtn');
    const resendCodeBtn = document.getElementById('resendCodeBtn');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmNewPassword = document.getElementById('toggleConfirmNewPassword');
    const newPasswordInput = document.getElementById('newPassword');

    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    if (verificationCodeForm) {
        verificationCodeForm.addEventListener('submit', handleVerifyCode);
    }

    if (newPasswordForm) {
        newPasswordForm.addEventListener('submit', handleResetPassword);
    }

    if (backBtn) {
        backBtn.addEventListener('click', goBackToEmailForm);
    }

    if (resendCodeBtn) {
        resendCodeBtn.addEventListener('click', resendVerificationCode);
    }

    if (toggleNewPassword) {
        toggleNewPassword.addEventListener('click', () => togglePasswordInput('newPassword'));
    }

    if (toggleConfirmNewPassword) {
        toggleConfirmNewPassword.addEventListener('click', () => togglePasswordInput('confirmNewPassword'));
    }

    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', checkResetPasswordStrength);
    }
});

function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function handleForgotPassword(e) {
    e.preventDefault();

    const email = document.getElementById('resetEmail').value.trim();
    const resetForm = document.getElementById('resetForm');
    const verifyCodeForm = document.getElementById('verifyCodeForm');

    clearMessages();

    if (!email) {
        showError('Please enter your email address');
        return;
    }

    if (!isValidEmail(email)) {
        showError('Please enter a valid email address');
        return;
    }

    // Check if email exists in registered users
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    let userFound = false;
    let userIndex = -1;

    for (let i = 0; i < registeredUsers.length; i++) {
        if (registeredUsers[i].email === email) {
            userFound = true;
            userIndex = i;
            break;
        }
    }

    // Also check demo account
    if (!userFound && email === 'admin@example.com') {
        userFound = true;
        userIndex = -2; // Special marker for demo account
    }

    if (!userFound) {
        showError('Email not found. Please check and try again.');
        return;
    }

    // Generate verification code
    currentVerificationCode = generateVerificationCode();
    codeExpireTime = Date.now() + (10 * 60 * 1000); // 10 minutes expiry

    // Store email for reset
    sessionStorage.setItem('resetEmail', email);
    sessionStorage.setItem('resetUserIndex', userIndex);
    sessionStorage.setItem('verificationCode', currentVerificationCode);
    sessionStorage.setItem('codeExpireTime', codeExpireTime);

    // Show success message with the code (simulating email)
    showSuccess(`Verification code sent! Your code is: ${currentVerificationCode}`);
    
    setTimeout(() => {
        resetForm.style.display = 'none';
        verifyCodeForm.style.display = 'block';
    }, 1500);
}

function handleVerifyCode(e) {
    e.preventDefault();

    const enteredCode = document.getElementById('verificationCode').value.trim();
    const storedCode = sessionStorage.getItem('verificationCode');
    const expireTime = parseInt(sessionStorage.getItem('codeExpireTime'));

    clearMessages();

    if (!enteredCode) {
        showError('Please enter the verification code');
        return;
    }

    // Check if code expired
    if (Date.now() > expireTime) {
        showError('Verification code has expired. Please request a new one.');
        return;
    }

    if (enteredCode !== storedCode) {
        showError('Invalid verification code. Please try again.');
        return;
    }

    // Code verified, show password reset form
    const verifyCodeForm = document.getElementById('verifyCodeForm');
    const resetPasswordForm = document.getElementById('resetPasswordForm');

    showSuccess('Code verified! Now set your new password.');
    
    setTimeout(() => {
        verifyCodeForm.style.display = 'none';
        resetPasswordForm.style.display = 'block';
    }, 1500);
}

function resendVerificationCode() {
    clearMessages();
    
    const email = sessionStorage.getItem('resetEmail');
    
    // Generate new code
    currentVerificationCode = generateVerificationCode();
    codeExpireTime = Date.now() + (10 * 60 * 1000);
    
    sessionStorage.setItem('verificationCode', currentVerificationCode);
    sessionStorage.setItem('codeExpireTime', codeExpireTime);
    
    // Clear previous code input
    document.getElementById('verificationCode').value = '';
    
    // Show new code
    showSuccess(`New code sent! Your code is: ${currentVerificationCode}`);
}

function handleResetPassword(e) {
    e.preventDefault();

    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;
    const userIndex = parseInt(sessionStorage.getItem('resetUserIndex'));

    clearMessages();

    if (!newPassword || !confirmPassword) {
        showError('Please fill in all fields');
        return;
    }

    if (!isValidPassword(newPassword)) {
        showError('Password must meet all requirements');
        return;
    }

    if (newPassword !== confirmPassword) {
        showError('Passwords do not match');
        return;
    }

    // Update password in localStorage
    if (userIndex === -2) {
        // Demo account - can't be changed
        showError('Cannot reset demo account password');
        return;
    }

    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    
    if (userIndex >= 0 && userIndex < registeredUsers.length) {
        registeredUsers[userIndex].password = newPassword;
        localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

        showSuccess('Password reset successfully! Redirecting to sign in...');

        setTimeout(() => {
            // Clear session data
            sessionStorage.removeItem('resetEmail');
            sessionStorage.removeItem('resetUserIndex');
            sessionStorage.removeItem('verificationCode');
            sessionStorage.removeItem('codeExpireTime');
            currentVerificationCode = null;
            codeExpireTime = null;
            
            window.location.href = 'signin.html';
        }, 2000);
    } else {
        showError('Error resetting password. Please try again.');
    }
}

function goBackToEmailForm() {
    const resetForm = document.getElementById('resetForm');
    const verifyCodeForm = document.getElementById('verifyCodeForm');
    const resetPasswordForm = document.getElementById('resetPasswordForm');
    
    clearMessages();
    document.getElementById('resetEmail').value = '';
    document.getElementById('verificationCode').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmNewPassword').value = '';
    
    resetForm.style.display = 'block';
    verifyCodeForm.style.display = 'none';
    resetPasswordForm.style.display = 'none';
}

function checkResetPasswordStrength() {
    const password = document.getElementById('newPassword').value;
    const strengthBar = document.getElementById('resetStrengthBar');
    const strengthText = document.getElementById('resetStrengthText');

    const strength = calculatePasswordStrength(password);

    strengthBar.classList.remove('weak', 'fair', 'good', 'strong');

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

function togglePasswordInput(inputId) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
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
