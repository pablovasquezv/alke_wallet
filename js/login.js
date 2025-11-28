
$(document).ready(function () {
    // LOGIN
    $("#loginForm").submit(function (e) {
        e.preventDefault();
        const email = $("#email").val().trim();
        const password = $("#password").val().trim();
        const emailCorrecto = "alkewallet@gmail.com";
        const passwordCorrecto = "alkewallet123";

        $("#alert-container").empty();

        if (email === emailCorrecto && password === passwordCorrecto) {
            mostrarAlerta("success", "¡Inicio de sesión exitoso! Redirigiendo...");
            setTimeout(() => {
                window.location.href = "menu.html";
            }, 1500);
        } else {
            mostrarAlerta("danger", "Credenciales incorrectas. Intenta nuevamente.");
        }
    });
    
    // Mostrar Alerta
    function mostrarAlerta(tipo, mensaje) {
        const container = $("#alert-container");
        container.empty();
        container.append(`
      <div class="alert alert-${tipo} alert-dismissible fade show text-center" role="alert">
        ${mensaje}
        <button type="button" class="close" data-dismiss="alert">&times;</button>
      </div>
    `);

        // Scroll suave hacia la alerta
        $('html, body').animate({
            scrollTop: container.offset().top - 100
        }, 500);
    } 

    // Mostrar/ocultar contraseña
    const togglePassword = $('#togglePassword');
    const passwordField = $('#password');

    togglePassword.on('click', function () {
        const type = passwordField.attr('type') === 'password' ? 'text' : 'password';
        passwordField.attr('type', type);
        $(this).text(type === 'password' ? 'Mostrar' : 'Ocultar');
    });
});
