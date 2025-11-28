$(document).ready(function () {

  // Mostrar saldo en diferentes páginas
  actualizarSaldoEnPagina();
  // ENVIAR DINERO
  window.mostrarFormularioContacto = function () {
    $("#formContacto").slideToggle();
  };
  cargarContactos();
  window.guardarContacto = function () {
    const nombre = $("#nombreContacto").val().trim();
    const cbu = $("#cbu").val().trim();
    const alias = $("#alias").val().trim();
    const banco = $("#banco").val().trim();

    if (!nombre || !cbu || !alias || !banco) {
      mostrarAlerta("warning", "Completa todos los campos del contacto.");
      return;
    }

    const contacto = { nombre, cbu, alias, banco };
    let contactos = JSON.parse(localStorage.getItem("contactos") || "[]");
    contactos.push(contacto);
    localStorage.setItem("contactos", JSON.stringify(contactos));

    // Limpiar formulario
    $("#nombreContacto, #cbu, #alias, #banco").val("");
    $("#formContacto").slideUp();

    cargarContactos();
    mostrarAlerta("success", `Contacto ${nombre} agregado correctamente.`);
  };

  function cargarContactos() {
    const lista = $("#listaContactos");
    lista.empty();
    lista.append(`<option value="">-- Selecciona un contacto --</option>`);

    const contactos = JSON.parse(localStorage.getItem("contactos") || "[]");
    contactos.forEach((c, i) => {
      lista.append(`<option value="${i}">${c.nombre} - ${c.alias} (${c.banco})</option>`);
    });
  }
  // Búsqueda de contactos
  $("#busquedaContacto").on("keyup", function () {
    const busqueda = $(this).val().toLowerCase();
    const contactos = JSON.parse(localStorage.getItem("contactos") || "[]");
    const lista = $("#listaContactos");

    lista.empty();
    lista.append(`<option value="">-- Selecciona un contacto --</option>`);

    contactos.forEach((c, i) => {
      if (c.nombre.toLowerCase().includes(busqueda) || c.alias.toLowerCase().includes(busqueda)) {
        lista.append(`<option value="${i}">${c.nombre} - ${c.alias} (${c.banco})</option>`);
      }
    });
  });

  // Mostrar información del contacto seleccionado
  $("#listaContactos").on("change", function () {
    const index = $(this).val();

    if (!index) {
      $("#infoContacto").slideUp();
      return;
    }

    const contactos = JSON.parse(localStorage.getItem("contactos") || "[]");
    const contacto = contactos[index];

    $("#contactoNombre").text(contacto.nombre);
    $("#contactoCbu").text(contacto.cbu);
    $("#contactoBanco").text(contacto.banco);
    $("#infoContacto").slideDown();
  });

  window.enviarDinero = function () {
    const monto = parseInt($("#montoEnvio").val());
    const index = $("#listaContactos").val();

    // Validar que se haya seleccionado un contacto
    if (!index) {
      mostrarAlerta("warning", "⚠️ Por favor selecciona un contacto.");
      return;
    }

    // Validar que el monto sea válido
    if (isNaN(monto) || monto <= 0) {
      mostrarAlerta("warning", "⚠️ Ingresa un monto válido mayor a cero.");
      return;
    }

    const contactos = JSON.parse(localStorage.getItem("contactos") || "[]");
    const contacto = contactos[index];
    let saldo = parseInt(localStorage.getItem("saldo"));

    // VALIDACIÓN CRÍTICA: Verificar saldo suficiente
    if (monto > saldo) {
      mostrarAlerta("danger", `
        <i class="fas fa-exclamation-triangle fa-2x mb-2"></i>
        <h5>Saldo insuficiente</h5>
        <p>No tienes suficiente saldo para realizar esta transferencia.</p>
        <p><strong>Saldo disponible:</strong> $${formatearMonto(saldo)}</p>
        <p><strong>Monto solicitado:</strong> $${formatearMonto(monto)}</p>
        <p><strong>Faltante:</strong> $${formatearMonto(monto - saldo)}</p>
      `);
      return;
    }

    // Si hay saldo suficiente, proceder con la transferencia
    saldo -= monto;
    localStorage.setItem("saldo", saldo.toString());

    guardarMovimiento(`Envío a ${contacto.nombre}`, -monto);

    // Limpiar formulario
    $("#montoEnvio").val("");
    $("#listaContactos").val("");
    $("#infoContacto").slideUp();

    // Actualizar saldo en pantalla
    actualizarSaldoEnPagina();

    mostrarAlerta("success", `
      <i class="fas fa-check-circle fa-2x mb-2 text-success"></i>
      <h5>¡Transferencia exitosa!</h5>
      <p>Has enviado <strong>$${formatearMonto(monto)}</strong> a <strong>${contacto.nombre}</strong></p>
      <p><strong>Nuevo saldo:</strong> $${formatearMonto(saldo)}</p>
      <small>Redirigiendo al menú principal...</small>
    `);

    setTimeout(() => {
      window.location.href = "menu.html";
    }, 3000);
  };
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


  function formatearMonto(monto) {
    return monto.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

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