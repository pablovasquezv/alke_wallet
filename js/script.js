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


  // MOVIMIENTOS
  function getTipoTransaccion(descripcion) {
    if (descripcion.includes("Depósito")) return "depósito";
    if (descripcion.includes("Envío")) return "transferencia";
    return "otro";
  }
 
  function mostrarUltimosMovimientos(filtro = "todos") {
    const lista = $("#listaMovimientos");
    const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]");
    lista.empty();

    const movimientosFiltrados = movimientos.filter(mov => {
      const tipo = getTipoTransaccion(mov.descripcion);
      return filtro === "todos" || filtro === tipo;
    });

    // Actualizar contador
    $("#totalMovimientos").text(movimientosFiltrados.length);

    if (movimientosFiltrados.length === 0) {
      $("#sinMovimientos").show();
      $("#resumenMovimientos").hide();
      return;
    } else {
      $("#sinMovimientos").hide();
      $("#resumenMovimientos").show();
    }

    movimientosFiltrados.reverse().forEach((mov, index) => {
      const badge = mov.monto > 0 ? "success" : "danger";
      const icono = mov.monto > 0 ? "arrow-down" : "paper-plane";
      const signo = mov.monto > 0 ? "+" : "";

      lista.append(`
        <li class="list-group-item d-flex justify-content-between align-items-center animate-item" style="animation-delay: ${index * 0.05}s">
          <div>
            <i class="fas fa-${icono} mr-2"></i>
            <strong>${mov.descripcion}</strong>
            ${mov.fecha ? `<br><small class="text-muted"><i class="far fa-clock"></i> ${mov.fecha}</small>` : ''}
          </div>
          <span class="badge badge-${badge} badge-pill badge-lg">
            ${signo}$${formatearMonto(Math.abs(mov.monto))}
          </span>
        </li>
      `);
    });
  }

  // Event listener para los botones de filtro
  $('input[name="filtro"]').change(function () {
    const filtro = $(this).val();
    mostrarUltimosMovimientos(filtro);
  });

  // También mantener compatibilidad con select si lo usas
  $("#filtroTipo").change(function () {
    const filtro = $(this).val();
    mostrarUltimosMovimientos(filtro);
  });

  mostrarUltimosMovimientos();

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