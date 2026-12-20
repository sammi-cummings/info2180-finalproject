document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form');
    const errorBox = document.getElementById('login-error');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorBox.textContent = '';

        try {
            const response = await fetch('php/login.php', {
                method: 'POST',
                body: new FormData(form)
            });
            const result = await response.json();

            if (result.success) {
                window.location.href = 'index.html';
            } else {
                errorBox.textContent = result.message;
            }
        } catch (err) {
            errorBox.textContent = 'Something went wrong. Please try again.';
        }
    });
});