$(document).ready(function () {
  // Inicializar saldo si no existe
  if (!localStorage.getItem("saldo")) {
    localStorage.setItem("saldo", "100000");
  }

  // Mostrar saldo en diferentes páginas
  actualizarSaldoEnPagina();

  // DEPÓSITO
  window.depositar = function () {
    const monto = parseInt($("#monto").val());

    if (isNaN(monto) || monto <= 0) {
      mostrarAlerta("warning", "Por favor ingresa un monto válido.");
      return;
    }

    let saldo = parseInt(localStorage.getItem("saldo"));
    saldo += monto;
    localStorage.setItem("saldo", saldo.toString());

    guardarMovimiento("Depósito", monto);

    $("#monto").val("");
    mostrarAlerta("success", `¡Depósito exitoso! Has agregado $${formatearMonto(monto)} a tu cuenta.`);
    // Después de modificar el saldo:
    localStorage.setItem("saldo", saldo.toString());
    actualizarSaldoEnPagina(); // actualizar la UI
    setTimeout(() => {
      window.location.href = "menu.html"; // redirigir después que la UI se actualizó
    }, 2000);

  };


  // FUNCIONES AUXILIARES
  window.guardarMovimiento = function (descripcion, monto) {
    const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]");
    movimientos.push({
      descripcion,
      monto,
      fecha: new Date().toLocaleString()
    });
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
  };

  // FUNCIÓN mostrarAlerta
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

    // FUNCIÓN formatearMonto
  function formatearMonto(monto) {
    return monto.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  // FUNCIÓN actualizarSaldoEnPagina
  function actualizarSaldoEnPagina() {
    let saldo = localStorage.getItem("saldo");
    if (!saldo) saldo = "0";
    const montoFormateado = formatearMonto(parseFloat(saldo));

    if ($("#saldoActual").length) {
      $("#saldoActual").text(`Saldo actual: $${montoFormateado}`);
    }

    if ($("#saldoMenu").length) {
      $("#saldoMenu").text(`$${montoFormateado}`);
    }

    if ($("#saldoDisponible").length) {
      $("#saldoDisponible").text(`$${montoFormateado}`);
    }
  }

});