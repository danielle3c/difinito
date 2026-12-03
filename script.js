let datos = {
    estudiantes: []
};

let estudianteActual = null;
let asignaturaActual = null;


// ==========================================================
// INICIO
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {

    cargarDatos();

    document
        .getElementById("btn-nuevo-estudiante")
        .addEventListener("click", nuevoEstudiante);

    document
        .getElementById("btn-nueva-asignatura")
        .addEventListener("click", nuevaAsignatura);

    document
        .getElementById("btn-agregar-nota")
        .addEventListener("click", agregarNota);

    document
        .getElementById("btn-borrar-asignatura")
        .addEventListener("click", borrarAsignatura);

    document
        .getElementById("input-nota")
        .addEventListener("keydown", event => {

            if (event.key === "Enter") {
                agregarNota();
            }

        });

    document
        .querySelectorAll(".recovery-buttons button")
        .forEach(boton => {

            boton.addEventListener("click", () => {

                calcularRecuperacion(
                    boton.dataset.modo
                );

            });

        });

});


// ==========================================================
// CARGAR DATOS DESDE PYTHON
// ==========================================================

async function cargarDatos() {

    try {

        const respuesta =
            await fetch("/api/datos");

        datos = await respuesta.json();

        mostrarEstudiantes();

    } catch (error) {

        console.error(error);

        alert(
            "No se pudieron cargar los datos."
        );

    }

}


// ==========================================================
// MOSTRAR ESTUDIANTES
// ==========================================================

function mostrarEstudiantes() {

    const lista =
        document.getElementById(
            "lista-estudiantes"
        );

    lista.innerHTML = "";


    datos.estudiantes.forEach(estudiante => {

        const li =
            document.createElement("li");

        if (
            estudianteActual &&
            estudianteActual.id === estudiante.id
        ) {

            li.classList.add("activo");

        }


        const nombreSpan =
            document.createElement("span");

        nombreSpan.textContent =
            estudiante.nombre;


        const botonBorrar =
            document.createElement("button");

        botonBorrar.className =
            "student-delete-btn";

        botonBorrar.title =
            "Eliminar estudiante";

        botonBorrar.textContent =
            "✕";

        botonBorrar.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                borrarEstudiante(
                    estudiante.id,
                    estudiante.nombre
                );

            }
        );


        li.appendChild(nombreSpan);
        li.appendChild(botonBorrar);


        li.addEventListener(
            "click",
            () => seleccionarEstudiante(
                estudiante.id
            )
        );


        lista.appendChild(li);

    });

}


// ==========================================================
// SELECCIONAR ESTUDIANTE
// ==========================================================

function seleccionarEstudiante(id) {

    estudianteActual =
        datos.estudiantes.find(
            estudiante =>
                estudiante.id === id
        );


    if (!estudianteActual) {
        return;
    }


    asignaturaActual = null;


    document
        .getElementById("vista-vacia")
        .classList.add("hidden");


    document
        .getElementById("vista-estudiante")
        .classList.remove("hidden");


    document
        .getElementById("nombre-estudiante")
        .textContent =
            estudianteActual.nombre;


    mostrarEstudiantes();

    mostrarAsignaturas();

}


// ==========================================================
// AGREGAR ESTUDIANTE
// ==========================================================

async function nuevoEstudiante() {

    const nombre =
        prompt(
            "Nombre completo del estudiante:"
        );


    if (!nombre || !nombre.trim()) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                "/api/estudiantes",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        nombre: nombre.trim()
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            alert(resultado.mensaje);

            return;

        }


        datos.estudiantes.push(
            resultado.estudiante
        );


        seleccionarEstudiante(
            resultado.estudiante.id
        );

    } catch (error) {

        console.error(error);

        alert(
            "Error al agregar estudiante."
        );

    }

}


// ==========================================================
// ELIMINAR ESTUDIANTE
// ==========================================================

async function borrarEstudiante(id, nombre) {

    const confirmar =
        confirm(
            `¿Eliminar a ${nombre}? Se perderá todo su historial.`
        );

    if (!confirmar) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                `/api/estudiantes/${id}`,
                {
                    method: "DELETE"
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            alert(resultado.mensaje);

            return;

        }


        datos.estudiantes =
            datos.estudiantes.filter(
                estudiante =>
                    estudiante.id !== id
            );


        if (
            estudianteActual &&
            estudianteActual.id === id
        ) {

            estudianteActual = null;

            asignaturaActual = null;

            document
                .getElementById("vista-estudiante")
                .classList.add("hidden");

            document
                .getElementById("vista-vacia")
                .classList.remove("hidden");

        }


        mostrarEstudiantes();

    } catch (error) {

        console.error(error);

        alert(
            "Error al eliminar estudiante."
        );

    }

}


// ==========================================================
// MOSTRAR ASIGNATURAS
// ==========================================================

function mostrarAsignaturas() {

    const tabs =
        document.getElementById(
            "tabs-asignaturas"
        );

    tabs.innerHTML = "";


    if (
        !estudianteActual ||
        estudianteActual.asignaturas.length === 0
    ) {

        document
            .getElementById(
                "panel-asignatura"
            )
            .classList.add("hidden");

        return;

    }


    estudianteActual.asignaturas.forEach(
        asignatura => {

            const boton =
                document.createElement("button");


            boton.className = "tab";


            if (
                asignaturaActual &&
                asignaturaActual.id === asignatura.id
            ) {

                boton.classList.add("activo");

            }


            boton.textContent =
                asignatura.nombre;


            boton.addEventListener(
                "click",
                () => seleccionarAsignatura(
                    asignatura.id
                )
            );


            tabs.appendChild(boton);

        }
    );


    if (!asignaturaActual) {

        seleccionarAsignatura(
            estudianteActual.asignaturas[0].id
        );

    }

}


// ==========================================================
// SELECCIONAR ASIGNATURA
// ==========================================================

function seleccionarAsignatura(id) {

    asignaturaActual =
        estudianteActual.asignaturas.find(
            asignatura =>
                asignatura.id === id
        );


    if (!asignaturaActual) {
        return;
    }


    document
        .getElementById(
            "panel-asignatura"
        )
        .classList.remove("hidden");


    document
        .getElementById(
            "materia-titulo"
        )
        .textContent =
            asignaturaActual.nombre;


    mostrarAsignaturas();

    mostrarNotas();

}


// ==========================================================
// AGREGAR ASIGNATURA
// ==========================================================

async function nuevaAsignatura() {

    if (!estudianteActual) {
        return;
    }


    const nombre =
        prompt(
            "Nombre de la asignatura:"
        );


    if (!nombre || !nombre.trim()) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                `/api/estudiantes/${estudianteActual.id}/asignaturas`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        nombre: nombre.trim()
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            alert(resultado.mensaje);

            return;

        }


        estudianteActual.asignaturas.push(
            resultado.asignatura
        );


        seleccionarAsignatura(
            resultado.asignatura.id
        );

    } catch (error) {

        console.error(error);

        alert(
            "Error al agregar asignatura."
        );

    }

}


// ==========================================================
// MOSTRAR NOTAS
// ==========================================================

function mostrarNotas() {

    const contenedor =
        document.getElementById(
            "filas-notas"
        );

    contenedor.innerHTML = "";


    if (
        !asignaturaActual ||
        asignaturaActual.notas.length === 0
    ) {

        contenedor.innerHTML = `
            <div class="ledger-empty">
                No hay evaluaciones registradas.
            </div>
        `;

        actualizarEstadisticas();

        return;

    }


    asignaturaActual.notas.forEach(
        nota => {

            const fila =
                document.createElement("div");

            fila.className = "ledger-row";


            const notaClase =
                nota.nota < 4
                    ? "baja"
                    : "alta";


            fila.innerHTML = `

                <span>
                    ${nombreTipo(nota.tipo)}
                </span>

                <span class="nota ${notaClase}">
                    ${formatearNota(nota.nota)}
                </span>

                <span class="pct">
                    ${nota.porcentaje}%
                </span>

                <button
                    class="borrar"
                    data-id="${nota.id}"
                >
                    Eliminar
                </button>

            `;


            fila
                .querySelector(".borrar")
                .addEventListener(
                    "click",
                    () => eliminarNota(nota.id)
                );


            contenedor.appendChild(fila);

        }
    );


    actualizarEstadisticas();

}


// ==========================================================
// AGREGAR NOTA
// ==========================================================

async function agregarNota() {

    if (!estudianteActual || !asignaturaActual) {

        mostrarMensaje(
            "Primero selecciona una asignatura.",
            true
        );

        return;

    }


    const tipo =
        document.getElementById(
            "select-tipo"
        ).value;


    const input =
        document.getElementById(
            "input-nota"
        );


    let valor =
        input.value.trim();


    if (valor.toLowerCase() === "salir") {

        input.value = "";

        mostrarMensaje(
            "Ingreso cancelado.",
            false
        );

        return;

    }


    valor =
        valor.replace(",", ".");


    const nota =
        parseFloat(valor);


    if (isNaN(nota)) {

        mostrarMensaje(
            "Ingresa una nota válida.",
            true
        );

        return;

    }


    if (nota < 1 || nota > 7) {

        mostrarMensaje(
            "La nota debe estar entre 1,0 y 7,0.",
            true
        );

        return;

    }


    try {

        const respuesta =
            await fetch(
                `/api/estudiantes/${estudianteActual.id}/asignaturas/${asignaturaActual.id}/notas`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        tipo: tipo,
                        nota: nota
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            mostrarMensaje(
                resultado.mensaje,
                true
            );

            return;

        }


        asignaturaActual.notas.push(
            resultado.nota
        );


        input.value = "";


        mostrarMensaje(
            "Nota guardada correctamente.",
            false
        );


        mostrarNotas();

    } catch (error) {

        console.error(error);

        mostrarMensaje(
            "Error al guardar la nota.",
            true
        );

    }

}


// ==========================================================
// ELIMINAR NOTA
// ==========================================================

async function eliminarNota(notaId) {

    if (!confirm("¿Eliminar esta nota?")) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                `/api/estudiantes/${estudianteActual.id}/asignaturas/${asignaturaActual.id}/notas/${notaId}`,
                {
                    method: "DELETE"
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            alert(resultado.mensaje);

            return;

        }


        asignaturaActual.notas =
            asignaturaActual.notas.filter(
                nota => nota.id !== notaId
            );


        mostrarNotas();

    } catch (error) {

        console.error(error);

        alert(
            "Error al eliminar la nota."
        );

    }

}


// ==========================================================
// ELIMINAR ASIGNATURA
// ==========================================================

async function borrarAsignatura() {

    if (
        !estudianteActual ||
        !asignaturaActual
    ) {
        return;
    }


    const confirmar =
        confirm(
            `¿Eliminar la asignatura "${asignaturaActual.nombre}"?`
        );


    if (!confirmar) {
        return;
    }


    try {

        const respuesta =
            await fetch(
                `/api/estudiantes/${estudianteActual.id}/asignaturas/${asignaturaActual.id}`,
                {
                    method: "DELETE"
                }
            );


        const resultado =
            await respuesta.json();


        if (!resultado.ok) {

            alert(resultado.mensaje);

            return;

        }


        estudianteActual.asignaturas =
            estudianteActual.asignaturas.filter(
                asignatura =>
                    asignatura.id !==
                    asignaturaActual.id
            );


        asignaturaActual = null;

        mostrarAsignaturas();

    } catch (error) {

        console.error(error);

        alert(
            "Error al eliminar la asignatura."
        );

    }

}


// ==========================================================
// ESTADÍSTICAS
// ==========================================================

function actualizarEstadisticas() {

    if (!asignaturaActual) {
        return;
    }


    const notasValidas =
        asignaturaActual.notas.filter(
            nota =>
                !nota.reemplazada
        );


    let porcentajeEvaluado = 0;

    let suma = 0;


    notasValidas.forEach(nota => {

        porcentajeEvaluado +=
            nota.porcentaje;

        suma +=
            nota.nota *
            (nota.porcentaje / 100);

    });


    const faltante =
        Math.max(
            0,
            100 - porcentajeEvaluado
        );


    document
        .getElementById(
            "stat-promedio"
        )
        .textContent =
            formatearNota(suma);


    document
        .getElementById(
            "stat-evaluado"
        )
        .textContent =
            `${porcentajeEvaluado}%`;


    document
        .getElementById(
            "stat-faltante"
        )
        .textContent =
            `${faltante}%`;


    const estadoWrap =
        document.getElementById(
            "stat-estado-wrap"
        );


    const estado =
        document.getElementById(
            "stat-estado"
        );


    if (porcentajeEvaluado > 0) {

        estadoWrap.classList.remove(
            "hidden"
        );


        if (suma >= 4) {

            estado.textContent =
                "APROBADO";

            estado.className =
                "stamp ok";

        } else {

            estado.textContent =
                "EN RIESGO";

            estado.className =
                "stamp mal";

        }

    } else {

        estadoWrap.classList.add(
            "hidden"
        );

    }


    mostrarFaltantes();

    mostrarRecuperacion(suma);

}


// ==========================================================
// MOSTRAR FALTANTES
// ==========================================================

function mostrarFaltantes() {

    const contenedor =
        document.getElementById(
            "faltantes"
        );


    const controles =
        asignaturaActual.notas.filter(
            nota =>
                nota.tipo === "control" &&
                !nota.reemplazada
        );


    const peps =
        asignaturaActual.notas.filter(
            nota =>
                nota.tipo === "pep" &&
                !nota.reemplazada
        );


    const mensajes = [];

    const controlesFaltan =
        2 - controles.length;

    const pepsFaltan =
        2 - peps.length;


    if (controlesFaltan > 0) {

        mensajes.push(
            `Faltan ${controlesFaltan} Control(es).`
        );

    } else {

        mensajes.push(
            "No faltan CONTROLES."
        );

    }


    if (pepsFaltan > 0) {

        mensajes.push(
            `Faltan ${pepsFaltan} PEP.`
        );

    } else {

        mensajes.push(
            "No faltan PEP."
        );

    }


    // ------------------------------------------------------
    // ESTIMACIÓN AUTOMÁTICA PARA LLEGAR A 4,0
    // ------------------------------------------------------

    const pesoFaltante =
        Math.max(0, controlesFaltan) * 15 +
        Math.max(0, pepsFaltan) * 35;


    if (pesoFaltante > 0) {

        let sumaActual = 0;

        asignaturaActual.notas
            .filter(nota => !nota.reemplazada)
            .forEach(nota => {

                sumaActual +=
                    nota.nota *
                    (nota.porcentaje / 100);

            });


        const notaNecesaria =
            (4 - sumaActual) /
            (pesoFaltante / 100);


        if (notaNecesaria > 7) {

            mensajes.push(
                "Con lo que llevas hasta ahora, no alcanzarías el 4,0 aunque saques nota máxima en lo que falta."
            );

        } else if (notaNecesaria <= 1) {

            mensajes.push(
                "Ya tienes el 4,0 asegurado aunque saques la nota mínima en lo que falta."
            );

        } else {

            mensajes.push(
                `Para llegar al 4,0 necesitas aproximadamente ${formatearNota(notaNecesaria)} en cada evaluación pendiente.`
            );

        }

    }


    contenedor.innerHTML = mensajes
        .map(
            mensaje =>
                `<p>${mensaje}</p>`
        )
        .join("");

}


// ==========================================================
// RECUPERACIÓN
// ==========================================================

function mostrarRecuperacion(promedio) {

    const recuperacion =
        document.getElementById(
            "recuperacion"
        );


    if (
        promedio < 4 &&
        asignaturaActual.notas.length > 0
    ) {

        recuperacion.classList.remove(
            "hidden"
        );

    } else {

        recuperacion.classList.add(
            "hidden"
        );

    }

}


// ==========================================================
// CALCULAR RECUPERACIÓN
// ==========================================================

function calcularRecuperacion(modo) {

    if (!asignaturaActual) {
        return;
    }


    const notas =
        asignaturaActual.notas.filter(
            nota =>
                !nota.reemplazada
        );


    let pesoActual = 0;
    let sumaActual = 0;


    notas.forEach(nota => {

        pesoActual +=
            nota.porcentaje;

        sumaActual +=
            nota.nota *
            nota.porcentaje /
            100;

    });


    const resultado =
        document.getElementById(
            "recuperacion-resultado"
        );


    if (modo === "par") {

        const peps =
            notas.filter(
                nota =>
                    nota.tipo === "pep"
            );


        if (peps.length === 0) {

            resultado.textContent =
                "No existe un PEP para reemplazar.";

            return;

        }


        const menor =
            Math.min(
                ...peps.map(
                    nota => nota.nota
                )
            );


        const nuevoPeso =
            pesoActual;


        const notaNecesaria =
            (4 - sumaActual +
                menor * 0.35) /
            0.35;


        resultado.textContent =
            `PAR: necesitas aproximadamente ${formatearNota(notaNecesaria)} para alcanzar 4,0.`;

    }


    if (modo === "card") {

        const controles =
            notas.filter(
                nota =>
                    nota.tipo === "control"
            );


        if (controles.length === 0) {

            resultado.textContent =
                "No existe un Control para reemplazar.";

            return;

        }


        const menor =
            Math.min(
                ...controles.map(
                    nota => nota.nota
                )
            );


        const notaNecesaria =
            (4 - sumaActual +
                menor * 0.15) /
            0.15;


        resultado.textContent =
            `CARD: necesitas aproximadamente ${formatearNota(notaNecesaria)} para alcanzar 4,0.`;

    }


    if (modo === "ambas") {

        const peps =
            notas.filter(
                nota =>
                    nota.tipo === "pep"
            );


        const controles =
            notas.filter(
                nota =>
                    nota.tipo === "control"
            );


        if (
            peps.length === 0 ||
            controles.length === 0
        ) {

            resultado.textContent =
                "Necesitas al menos un PEP y un Control.";

            return;

        }


        const menorPEP =
            Math.min(
                ...peps.map(
                    nota => nota.nota
                )
            );


        const menorControl =
            Math.min(
                ...controles.map(
                    nota => nota.nota
                )
            );


        const notaNecesaria =
            (
                4 -
                sumaActual +
                menorPEP * 0.35 +
                menorControl * 0.15
            ) / 0.50;


        resultado.textContent =
            `PAR + CARD: necesitas aproximadamente ${formatearNota(notaNecesaria)} como promedio entre ambas para alcanzar 4,0.`;

    }

}


// ==========================================================
// FUNCIONES AUXILIARES
// ==========================================================

function nombreTipo(tipo) {

    const nombres = {

        control: "Control",

        pep: "PEP",

        card: "CARD",

        par: "PAR"

    };


    return nombres[tipo] || tipo;

}


function formatearNota(nota) {

    return Number(nota)
        .toFixed(1)
        .replace(".", ",");

}


function mostrarMensaje(texto, error) {

    const mensaje =
        document.getElementById(
            "mensaje-nota"
        );


    mensaje.textContent =
        texto;


    mensaje.className =
        error
            ? "msg error"
            : "msg ok";

}