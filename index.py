from flask import Flask, jsonify, request, send_from_directory
import json
import os

app = Flask(__name__)

ARCHIVO_DATOS = "HISTORIAL_SEMESTRAL.json"


# ==========================================================
# ARCHIVO JSON
# ==========================================================

def cargar_datos():
    if not os.path.exists(ARCHIVO_DATOS):
        datos = {
            "estudiantes": []
        }

        guardar_datos(datos)
        return datos

    try:
        with open(ARCHIVO_DATOS, "r", encoding="utf-8") as archivo:
            return json.load(archivo)

    except (json.JSONDecodeError, FileNotFoundError):
        return {
            "estudiantes": []
        }


def guardar_datos(datos):
    with open(ARCHIVO_DATOS, "w", encoding="utf-8") as archivo:
        json.dump(
            datos,
            archivo,
            ensure_ascii=False,
            indent=4
        )


# ==========================================================
# PÁGINA PRINCIPAL
# ==========================================================

@app.route("/")
def inicio():
    return send_from_directory(".", "index.html")


# ==========================================================
# ARCHIVOS CSS / JS
# ==========================================================

@app.route("/<path:archivo>")
def archivos(archivo):
    return send_from_directory(".", archivo)


# ==========================================================
# OBTENER TODOS LOS DATOS
# ==========================================================

@app.route("/api/datos", methods=["GET"])
def obtener_datos():

    datos = cargar_datos()

    return jsonify(datos)


# ==========================================================
# AGREGAR ESTUDIANTE
# ==========================================================

@app.route("/api/estudiantes", methods=["POST"])
def agregar_estudiante():

    datos = cargar_datos()

    informacion = request.json

    nombre = informacion.get("nombre", "").strip()

    if not nombre:
        return jsonify({
            "ok": False,
            "mensaje": "El nombre es obligatorio."
        }), 400

    nuevo_id = 1

    if datos["estudiantes"]:
        nuevo_id = max(
            estudiante["id"]
            for estudiante in datos["estudiantes"]
        ) + 1

    estudiante = {
        "id": nuevo_id,
        "nombre": nombre,
        "asignaturas": []
    }

    datos["estudiantes"].append(estudiante)

    guardar_datos(datos)

    return jsonify({
        "ok": True,
        "estudiante": estudiante
    })


# ==========================================================
# ELIMINAR ESTUDIANTE
# ==========================================================

@app.route("/api/estudiantes/<int:estudiante_id>", methods=["DELETE"])
def eliminar_estudiante(estudiante_id):

    datos = cargar_datos()

    estudiantes = datos["estudiantes"]

    nueva_lista = [
        estudiante for estudiante in estudiantes
        if estudiante["id"] != estudiante_id
    ]

    if len(nueva_lista) == len(estudiantes):

        return jsonify({
            "ok": False,
            "mensaje": "Estudiante no encontrado."
        }), 404

    datos["estudiantes"] = nueva_lista

    guardar_datos(datos)

    return jsonify({
        "ok": True
    })


# ==========================================================
# AGREGAR ASIGNATURA
# ==========================================================

@app.route("/api/estudiantes/<int:estudiante_id>/asignaturas", methods=["POST"])
def agregar_asignatura(estudiante_id):

    datos = cargar_datos()

    informacion = request.json

    nombre = informacion.get("nombre", "").strip()

    if not nombre:
        return jsonify({
            "ok": False,
            "mensaje": "El nombre de la asignatura es obligatorio."
        }), 400

    for estudiante in datos["estudiantes"]:

        if estudiante["id"] == estudiante_id:

            nuevo_id = 1

            if estudiante["asignaturas"]:
                nuevo_id = max(
                    asignatura["id"]
                    for asignatura in estudiante["asignaturas"]
                ) + 1

            asignatura = {
                "id": nuevo_id,
                "nombre": nombre,
                "notas": []
            }

            estudiante["asignaturas"].append(asignatura)

            guardar_datos(datos)

            return jsonify({
                "ok": True,
                "asignatura": asignatura
            })

    return jsonify({
        "ok": False,
        "mensaje": "Estudiante no encontrado."
    }), 404


# ==========================================================
# AGREGAR NOTA
# ==========================================================

@app.route(
    "/api/estudiantes/<int:estudiante_id>/asignaturas/<int:asignatura_id>/notas",
    methods=["POST"]
)
def agregar_nota(estudiante_id, asignatura_id):

    datos = cargar_datos()

    informacion = request.json

    tipo = informacion.get("tipo")
    nota = informacion.get("nota")

    try:
        nota = float(str(nota).replace(",", "."))
    except (ValueError, TypeError):
        return jsonify({
            "ok": False,
            "mensaje": "La nota no es válida."
        }), 400

    if nota < 1.0 or nota > 7.0:
        return jsonify({
            "ok": False,
            "mensaje": "La nota debe estar entre 1,0 y 7,0."
        }), 400

    pesos = {
        "control": 15,
        "pep": 35,
        "card": 15,
        "par": 35
    }

    if tipo not in pesos:
        return jsonify({
            "ok": False,
            "mensaje": "Tipo de evaluación inválido."
        }), 400

    for estudiante in datos["estudiantes"]:

        if estudiante["id"] != estudiante_id:
            continue

        for asignatura in estudiante["asignaturas"]:

            if asignatura["id"] != asignatura_id:
                continue

            # ----------------------------------------------
            # CONTROL
            # ----------------------------------------------

            if tipo == "control":

                controles = [
                    n for n in asignatura["notas"]
                    if n["tipo"] == "control"
                ]

                if len(controles) >= 2:
                    return jsonify({
                        "ok": False,
                        "mensaje": "Ya existen 2 controles."
                    }), 400

            # ----------------------------------------------
            # PEP
            # ----------------------------------------------

            if tipo == "pep":

                peps = [
                    n for n in asignatura["notas"]
                    if n["tipo"] == "pep"
                ]

                if len(peps) >= 2:
                    return jsonify({
                        "ok": False,
                        "mensaje": "Ya existen 2 PEP."
                    }), 400

            # ----------------------------------------------
            # CARD
            # ----------------------------------------------

            if tipo == "card":

                controles = [
                    n for n in asignatura["notas"]
                    if n["tipo"] == "control"
                ]

                if not controles:
                    return jsonify({
                        "ok": False,
                        "mensaje": "No existe un Control para reemplazar."
                    }), 400

                menor = min(controles, key=lambda x: x["nota"])

                menor["reemplazada"] = True
                menor["reemplazada_por"] = "CARD"

            # ----------------------------------------------
            # PAR
            # ----------------------------------------------

            if tipo == "par":

                peps = [
                    n for n in asignatura["notas"]
                    if n["tipo"] == "pep"
                ]

                if not peps:
                    return jsonify({
                        "ok": False,
                        "mensaje": "No existe un PEP para reemplazar."
                    }), 400

                menor = min(peps, key=lambda x: x["nota"])

                menor["reemplazada"] = True
                menor["reemplazada_por"] = "PAR"

            # ----------------------------------------------
            # GUARDAR
            # ----------------------------------------------

            nueva_nota = {
                "id": len(asignatura["notas"]) + 1,
                "tipo": tipo,
                "nota": nota,
                "porcentaje": pesos[tipo]
            }

            asignatura["notas"].append(nueva_nota)

            guardar_datos(datos)

            return jsonify({
                "ok": True,
                "nota": nueva_nota
            })

    return jsonify({
        "ok": False,
        "mensaje": "Asignatura no encontrada."
    }), 404


# ==========================================================
# ELIMINAR NOTA
# ==========================================================

@app.route(
    "/api/estudiantes/<int:estudiante_id>/asignaturas/<int:asignatura_id>/notas/<int:nota_id>",
    methods=["DELETE"]
)
def eliminar_nota(estudiante_id, asignatura_id, nota_id):

    datos = cargar_datos()

    for estudiante in datos["estudiantes"]:

        if estudiante["id"] != estudiante_id:
            continue

        for asignatura in estudiante["asignaturas"]:

            if asignatura["id"] != asignatura_id:
                continue

            notas = asignatura["notas"]

            nueva_lista = [
                nota for nota in notas
                if nota["id"] != nota_id
            ]

            if len(nueva_lista) == len(notas):

                return jsonify({
                    "ok": False,
                    "mensaje": "Nota no encontrada."
                }), 404

            asignatura["notas"] = nueva_lista

            guardar_datos(datos)

            return jsonify({
                "ok": True
            })

    return jsonify({
        "ok": False,
        "mensaje": "No encontrado."
    }), 404


# ==========================================================
# ELIMINAR ASIGNATURA
# ==========================================================

@app.route(
    "/api/estudiantes/<int:estudiante_id>/asignaturas/<int:asignatura_id>",
    methods=["DELETE"]
)
def eliminar_asignatura(estudiante_id, asignatura_id):

    datos = cargar_datos()

    for estudiante in datos["estudiantes"]:

        if estudiante["id"] != estudiante_id:
            continue

        asignaturas = estudiante["asignaturas"]

        estudiante["asignaturas"] = [
            asignatura
            for asignatura in asignaturas
            if asignatura["id"] != asignatura_id
        ]

        guardar_datos(datos)

        return jsonify({
            "ok": True
        })

    return jsonify({
        "ok": False,
        "mensaje": "Estudiante no encontrado."
    }), 404


# ==========================================================
# INICIAR SERVIDOR
# ==========================================================

if __name__ == "__main__":

    print()
    print("========================================")
    print("       LIBRO DE CLASES VATE")
    print("========================================")
    print()
    print("Servidor iniciado en:")
    print("http://127.0.0.1:5000")
    print()
    print("Presiona CTRL + C para detener.")
    print("========================================")
    print()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )