document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.querySelector('.login-form');
    const registrationForm = document.querySelector('.registration-form');
    const toggleFormButton = document.getElementById('toggleForm');
    const formTitle = document.getElementById('formTitle');
    const confirmPasswordField = document.getElementById('confirmPassword');
    const registerPasswordField = document.getElementById('registerPassword');

    // Fonction pour basculer entre les formulaires
    toggleFormButton.addEventListener('click', function(e) {
        e.preventDefault();
        if (loginForm.style.display === 'none') {
            loginForm.style.display = 'block';
            registrationForm.style.display = 'none';
            formTitle.textContent = 'Connexion';
            toggleFormButton.textContent = 'Créer un compte !';
        } else {
            loginForm.style.display = 'none';
            registrationForm.style.display = 'block';
            formTitle.textContent = 'Inscription';
            toggleFormButton.textContent = 'Déjà un compte ? Connectez-vous !';
        }
    });

    // Validation côté client pour la confirmation du mot de passe
    if (confirmPasswordField && registerPasswordField) {
        confirmPasswordField.addEventListener('keyup', function() {
            if (registerPasswordField.value !== confirmPasswordField.value) {
                confirmPasswordField.setCustomValidity("Les mots de passe ne correspondent pas.");
            } else {
                confirmPasswordField.setCustomValidity('');
            }
        });
        registerPasswordField.addEventListener('keyup', function() {
            if (registerPasswordField.value !== confirmPasswordField.value) {
                confirmPasswordField.setCustomValidity("Les mots de passe ne correspondent pas.");
            } else {
                confirmPasswordField.setCustomValidity('');
            }
        });
    }
});
