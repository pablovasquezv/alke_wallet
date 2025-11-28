$(document).ready(function () {
  // Inicializar saldo si no existe
  if (!localStorage.getItem("saldo")) {
    localStorage.setItem("saldo", "100000");
  }

  // Mostrar saldo en diferentes páginas
  actualizarSaldoEnPagina();

  // MOVIMIENTOS
  function getTipoTransaccion(descripcion) {
    if (descripcion.includes("Depósito")) return "depósito";
    if (descripcion.includes("Envío")) return "transferencia";
    return "otro";
  }

  /* Mostrar últimos movimientos*/
 function mostrarUltimosMovimientos(filtro = "todos") {
    const tablaBody = $("#tablaMovimientos tbody");
    const movimientos = JSON.parse(localStorage.getItem("movimientos") || "[]");
    tablaBody.empty();

    const movimientosFiltrados = movimientos.filter(mov => {
        const tipo = getTipoTransaccion(mov.descripcion);
        return filtro === "todos" || filtro === tipo;
    });

    $("#totalMovimientos").text(movimientosFiltrados.length);

    if (movimientosFiltrados.length === 0) {
        $("#sinMovimientos").show();
        $("#resumenMovimientos").hide();
        return;
    } else {
        $("#sinMovimientos").hide();
        $("#resumenMovimientos").show();
    }

    movimientosFiltrados.reverse().forEach(mov => {
        const badge = mov.monto > 0 ? "success" : "danger";
        const signo = mov.monto > 0 ? "+" : "";
        tablaBody.append(`
        <tr>
            <td><strong>${mov.descripcion}</strong></td>
            <td><span class="badge badge-${badge}">${signo}$${formatearMonto(Math.abs(mov.monto))}</span></td>
            <td>${mov.fecha ? mov.fecha : ""}</td>
        </tr>
        `);
    });

    // Configuración DataTable en español
    const opcionesDataTable = {
        paging: true,
        searching: true,
        order: [[2, "desc"]], // ordena por fecha descendente
        lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
        pageLength: 5,
        language: {
            "lengthMenu": "Mostrar _MENU_ registros por página",
            "zeroRecords": "No se encontraron resultados",
            "info": "Mostrando páginas _PAGE_ de _PAGES_",
            "infoEmpty": "No hay registros",
            "infoFiltered": "(filtrado de _MAX_ registros)",
            "search": "Buscar:",
            "paginate": {
                "first": "Primero",
                "last": "Último",
                "next": "Siguiente",
                "previous": "Anterior"
            }
        }
    };

    // Inicializa DataTable (si no está inicializado)
    if (!$.fn.DataTable.isDataTable("#tablaMovimientos")) {
        $("#tablaMovimientos").DataTable(opcionesDataTable);
    } else {
        // Si ya está inicializado, destruye y reinicializa para aplicar cambios
        $("#tablaMovimientos").DataTable().clear().destroy();
        $("#tablaMovimientos").DataTable(opcionesDataTable);
    }
}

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