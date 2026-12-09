"use strict";
// ─────────────────────────────────────────────────────────────
//  MiBono · app.js — YA HECHO. No hace falta tocarlo.
//  Esta es la "cara" de la aplicación: pinta la pantalla y,
//  cuando pulsas un botón, llama a las PROPIEDADES y MÉTODOS
//  de tus objetos. Si tus métodos cumplen su ficha, todo funciona.
// ─────────────────────────────────────────────────────────────

const CLAVE = "mibono";
const zona = document.querySelector("#app");
const cajaAviso = document.querySelector("#aviso");
let bono = null;

const hayBono = () => typeof Bono === "function";
const hayJoven = () => typeof BonoJoven === "function";
const euros = (n) => `${Number(n).toFixed(2).replace(".", ",")} €`;

function crear(etiqueta, opciones = {}, hijos = []) {
  const el = document.createElement(etiqueta);
  if (opciones.clase) el.className = opciones.clase;
  if (opciones.texto !== undefined) el.textContent = opciones.texto;
  for (const [nombre, valor] of Object.entries(opciones.attrs ?? {})) el.setAttribute(nombre, valor);
  if (opciones.alPulsar) el.addEventListener("click", opciones.alPulsar);
  for (const hijo of hijos) if (hijo) el.append(hijo);
  return el;
}

function avisar(texto, tipo = "info") {
  cajaAviso.textContent = texto;
  cajaAviso.className = `aviso ${tipo}`;
  cajaAviso.hidden = false;
}

function falta(metodo) {
  avisar(`Falta el método ${metodo} en tu clase (mira su ficha en el PDF).`, "error");
}

// ── Guardar y recuperar (Parte 4) ────────────────────────────
function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(bono));
}

function recuperar() {
  const guardado = localStorage.getItem(CLAVE);
  if (!guardado || !hayBono()) return null;
  if (typeof Bono.fromJSON !== "function") {
    avisar("Hay un bono guardado, pero todavía no existe Bono.fromJSON() (Parte 4). Empiezas con uno nuevo.", "info");
    return null;
  }
  try {
    return Bono.fromJSON(JSON.parse(guardado));
  } catch (error) {
    avisar(`No se ha podido recuperar el bono guardado: ${error.message}`, "error");
    return null;
  }
}

// ── Pantallas ────────────────────────────────────────────────
function pintar() {
  zona.replaceChildren();
  if (!hayBono()) zona.append(pantallaEspera());
  else if (!bono) zona.append(pantallaCrear());
  else zona.append(pantallaBono());
}

function pantallaEspera() {
  return crear("div", { clase: "vacio" }, [
    crear("b", { texto: "Aquí aparecerá tu bono" }),
    crear("p", { texto: "Cuando exista la clase Bono (Parte 2), esta pantalla cobrará vida." }),
    crear("p", { texto: "Mientras tanto: trabaja en js/literal.js, mira el panel de pruebas y usa la consola (F12)." }),
  ]);
}

function pantallaCrear() {
  const titular = crear("input", { attrs: { id: "f-titular", autocomplete: "name", placeholder: "Nombre y apellido" } });
  const pin = crear("input", { attrs: { id: "f-pin", type: "password", inputmode: "numeric", maxlength: "4", placeholder: "4 cifras" } });
  const tipo = crear("select", { attrs: { id: "f-tipo" } }, [
    crear("option", { texto: "General", attrs: { value: "General" } }),
    crear("option", { texto: "Joven (menores de 26)", attrs: { value: "Joven" } }),
  ]);
  const edad = crear("input", { attrs: { id: "f-edad", type: "number", min: "0", placeholder: "Edad" } });
  const filaEdad = crear("label", {}, [document.createTextNode("Edad"), edad]);
  filaEdad.hidden = true;
  tipo.addEventListener("change", () => { filaEdad.hidden = tipo.value !== "Joven"; });

  const form = crear("form", { clase: "form" }, [
    crear("label", {}, [document.createTextNode("Titular"), titular]),
    crear("label", {}, [document.createTextNode("PIN"), pin]),
    crear("label", {}, [document.createTextNode("Tipo de bono"), tipo]),
    filaEdad,
    crear("button", { texto: "Crear bono", attrs: { type: "submit" } }),
  ]);

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    try {
      if (tipo.value === "Joven") {
        if (!hayJoven()) throw new Error("Todavía no existe la clase BonoJoven (Parte 3).");
        bono = new BonoJoven(titular.value, pin.value, Number(edad.value));
      } else {
        bono = new Bono(titular.value, pin.value);
      }
      guardar();
      avisar(`Bono creado para ${bono.titular}.`, "ok");
      pintar();
    } catch (error) {
      avisar(error.message, "error");
    }
  });

  return crear("div", { clase: "caja" }, [crear("h3", { texto: "Crea tu bono" }), form]);
}

function pantallaBono() {
  const precio = typeof bono.precioViaje === "function" ? euros(bono.precioViaje()) : "—";
  const tipo = bono.tipo ?? "—";

  const tarjeta = crear("div", { clase: tipo === "Joven" ? "tarjeta joven" : "tarjeta" }, [
    crear("div", { clase: "t-fila" }, [
      crear("span", { clase: "t-marca", texto: "MiBono" }),
      crear("span", { clase: "t-tipo", texto: tipo }),
    ]),
    crear("p", { clase: "t-titular", texto: bono.titular ?? "—" }),
    crear("p", { clase: "t-saldo", texto: bono.saldoTexto ?? euros(bono.saldo ?? 0) }),
    crear("div", { clase: "t-datos" }, [
      crear("span", {}, [document.createTextNode("Viajes hechos: "), crear("b", { texto: String(bono.viajes ?? "—") })]),
      crear("span", {}, [document.createTextNode("Te quedan: "), crear("b", { texto: String(bono.viajesRestantes ?? "—") })]),
      crear("span", {}, [document.createTextNode("Precio por viaje: "), crear("b", { texto: precio })]),
    ]),
  ]);

  const botonViajar = crear("button", { clase: "grande", texto: "Validar viaje", alPulsar: () => {
    if (typeof bono.validar !== "function") return falta("validar()");
    if (bono.validar()) {
      guardar();
      pintar();
      avisar(`Buen viaje. Se ha descontado ${precio}.`, "ok");
    } else {
      avisar("Saldo insuficiente: recarga antes de viajar.", "error");
    }
  } });

  const importe = crear("input", { attrs: { type: "number", step: "0.5", placeholder: "Otro importe", "aria-label": "Importe a recargar" } });
  const recargar = (cantidad) => {
    if (typeof bono.recargar !== "function") return falta("recargar()");
    if (bono.recargar(cantidad)) {
      guardar();
      pintar();
      avisar(`Recarga de ${euros(cantidad)} hecha.`, "ok");
    } else {
      avisar(`Recarga no válida: tiene que estar entre ${euros(Bono.RECARGA_MINIMA ?? 5)} y ${euros(Bono.RECARGA_MAXIMA ?? 50)}.`, "error");
    }
  };
  const zonaRecarga = crear("div", { clase: "recarga" }, [
    ...[5, 10, 20].map((n) => crear("button", { clase: "sec", texto: `+${n} €`, alPulsar: () => recargar(n) })),
    importe,
    crear("button", { texto: "Recargar", alPulsar: () => recargar(Number(importe.value)) }),
  ]);

  const pinActual = crear("input", { attrs: { type: "password", inputmode: "numeric", maxlength: "4", placeholder: "PIN actual" } });
  const pinNuevo = crear("input", { attrs: { type: "password", inputmode: "numeric", maxlength: "4", placeholder: "PIN nuevo" } });
  const zonaPin = crear("details", {}, [
    crear("summary", { texto: "Cambiar PIN" }),
    crear("div", { clase: "form" }, [
      pinActual,
      pinNuevo,
      crear("button", { clase: "sec", texto: "Cambiar", alPulsar: () => {
        if (typeof bono.cambiarPin !== "function") return falta("cambiarPin()");
        if (bono.cambiarPin(pinActual.value, pinNuevo.value)) {
          guardar();
          avisar("PIN cambiado.", "ok");
        } else {
          avisar("No se ha cambiado: el PIN actual no coincide o el nuevo no tiene 4 cifras.", "error");
        }
        pinActual.value = "";
        pinNuevo.value = "";
      } }),
    ]),
  ]);

  const movimientos = Array.isArray(bono.historial) ? [...bono.historial].reverse() : [];
  const lista = movimientos.length
    ? crear("ul", { clase: "movs" }, movimientos.map((m) => {
        const hora = m.fecha ? new Date(m.fecha).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "";
        return crear("li", {}, [
          crear("span", {}, [document.createTextNode(m.tipo ?? "—"), crear("span", { clase: "hora", texto: hora })]),
          crear("span", { clase: m.importe >= 0 ? "mas" : "menos", texto: `${m.importe >= 0 ? "+" : "−"}${euros(Math.abs(m.importe))}` }),
        ]);
      }))
    : crear("p", { clase: "nada", texto: "Sin movimientos todavía." });

  const borrar = crear("button", { clase: "peligro", texto: "Borrar el bono de este navegador", alPulsar: () => {
    localStorage.removeItem(CLAVE);
    bono = null;
    pintar();
    avisar("Bono borrado. Puedes crear otro.", "info");
  } });

  return crear("div", {}, [
    tarjeta,
    crear("div", { clase: "caja acciones" }, [botonViajar, crear("h3", { texto: "Recargar" }), zonaRecarga, zonaPin]),
    crear("div", { clase: "caja" }, [crear("h3", { texto: "Movimientos" }), lista]),
    borrar,
  ]);
}

// ── Arranque ─────────────────────────────────────────────────
bono = recuperar();
pintar();
