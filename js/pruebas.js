"use strict";
// ─────────────────────────────────────────────────────────────
//  MiBono · pruebas.js — YA HECHO. No lo toques.
//  Comprueba que tus objetos cumplen sus fichas. Trabaja con
//  copias: no toca el bono de la app ni lo guardado en el navegador.
//  Para volver a pasar las pruebas: guarda tu archivo y recarga (F5).
// ─────────────────────────────────────────────────────────────
(() => {
  const panel = document.querySelector("#pruebas");

  // ── Ayudantes ──────────────────────────────────────────────
  const ver = (v) => (typeof v === "string" ? `"${v}"` : JSON.stringify(v) ?? String(v));
  const cerca = (a, b) => typeof a === "number" && Math.abs(a - b) < 1e-9;
  const comprobar = (cumple, pista) => { if (!cumple) throw new Error(pista); };
  const igual = (real, esperado, que) =>
    comprobar(typeof esperado === "number" ? cerca(real, esperado) : real === esperado,
      `${que}: se esperaba ${ver(esperado)} y hay ${ver(real)}`);
  const lanza = (accion) => { try { accion(); return false; } catch { return true; } };
  const sinEspacioRaro = (texto) => String(texto).replace(/\u00a0|\u202f/g, " ");
  const esFlecha = (f) => typeof f === "function" && /^(async\s+)?(\([^)]*\)|[\w$]+)\s*=>/.test(String(f));
  const sinFlecha = (objeto, metodo) => comprobar(!esFlecha(objeto[metodo]),
    `${metodo} es una función flecha y las flechas no tienen su propio this: escríbelo como ${metodo}() { ... }`);
  class Pendiente extends Error {}

  const nuevoBono = () => new Bono("Mario Ruiz", "1234");
  const nuevoJoven = () => new BonoJoven("Aitana Ríos", "2468", 19);

  // ── Las pruebas, parte a parte ─────────────────────────────
  const PARTES = [
    {
      titulo: "Parte 1 · Objeto literal",
      existe: () => typeof miBono === "object" && miBono !== null,
      falta: "Todavía no existe miBono en js/literal.js",
      // Cada prueba deja miBono como estaba, para que un fallo no arrastre a los demás
      foto: () => { const copia = { ...miBono }; return () => Object.assign(miBono, copia); },
      pruebas: [
        ["Existe el objeto miBono", () => {}],
        ["Tiene titular, saldo y viajes con sus valores iniciales", () => {
          igual(miBono.titular, "Lucía Gómez", "titular");
          igual(miBono.saldo, 10, "saldo");
          igual(miBono.viajes, 0, "viajes");
        }],
        ["recargar(5) suma 5 € al saldo", () => {
          const copia = { ...miBono };
          comprobar(typeof copia.recargar === "function", "No existe el método recargar()");
          sinFlecha(copia, "recargar");
          copia.recargar(5);
          comprobar(miBono.saldo === 10, "Has cambiado miBono directamente: dentro del método usa this, no miBono");
          igual(copia.saldo, 15, "saldo después de recargar(5)");
        }],
        ["validar() resta 1,50 € y suma un viaje", () => {
          const copia = { ...miBono };
          comprobar(typeof copia.validar === "function", "No existe el método validar()");
          sinFlecha(copia, "validar");
          copia.validar();
          comprobar(miBono.saldo === 10, "Has cambiado miBono directamente: dentro del método usa this, no miBono");
          igual(copia.saldo, 8.5, "saldo después de validar()");
          igual(copia.viajes, 1, "viajes después de validar()");
        }],
        ["resumen() devuelve el texto de la ficha", () => {
          comprobar(typeof miBono.resumen === "function", "No existe el método resumen()");
          sinFlecha(miBono, "resumen");
          igual(miBono.resumen(), "Lucía Gómez · saldo 10 € · viajes 0", "resumen()");
        }],
        ["Los métodos funcionan con cualquier objeto (usan this)", () => {
          const otro = { ...miBono, titular: "Pablo Sanz", saldo: 3, viajes: 2 };
          igual(otro.resumen(), "Pablo Sanz · saldo 3 € · viajes 2", "resumen() de otro objeto");
        }],
      ],
    },
    {
      titulo: "Parte 2 · La clase Bono",
      existe: () => typeof Bono === "function",
      falta: "Todavía no existe la clase Bono en js/bono.js",
      pruebas: [
        ["Existe la clase Bono", () => {}],
        ["Un bono nuevo empieza con saldo 0, viajes 0 e historial vacío", () => {
          const b = nuevoBono();
          igual(b.saldo, 0, "saldo");
          igual(b.viajes, 0, "viajes");
          comprobar(Array.isArray(b.historial) && b.historial.length === 0, "historial tiene que ser un array vacío");
        }],
        ["Constantes estáticas: PRECIO_VIAJE, RECARGA_MINIMA y RECARGA_MAXIMA", () => {
          igual(Bono.PRECIO_VIAJE, 1.5, "Bono.PRECIO_VIAJE");
          igual(Bono.RECARGA_MINIMA, 5, "Bono.RECARGA_MINIMA");
          igual(Bono.RECARGA_MAXIMA, 50, "Bono.RECARGA_MAXIMA");
          comprobar(nuevoBono().PRECIO_VIAJE === undefined, "PRECIO_VIAJE tiene que ser static (de la clase, no de cada bono)");
        }],
        ["precioViaje() devuelve 1,50 €", () => igual(nuevoBono().precioViaje(), 1.5, "precioViaje()")],
        ["recargar(10) devuelve true y suma 10 €", () => {
          const b = nuevoBono();
          igual(b.recargar(10), true, "lo que devuelve recargar(10)");
          igual(b.saldo, 10, "saldo");
        }],
        ["recargar() rechaza 2, 60 y \"10\" (devuelve false y no toca el saldo)", () => {
          const b = nuevoBono();
          igual(b.recargar(2), false, "recargar(2)");
          igual(b.recargar(60), false, "recargar(60)");
          igual(b.recargar("10"), false, "recargar(\"10\")");
          igual(b.saldo, 0, "saldo después de recargas no válidas");
        }],
        ["validar() con 10 € devuelve true, deja 8,50 € y 1 viaje", () => {
          const b = nuevoBono();
          b.recargar(10);
          igual(b.validar(), true, "lo que devuelve validar()");
          igual(b.saldo, 8.5, "saldo");
          igual(b.viajes, 1, "viajes");
        }],
        ["validar() sin saldo devuelve false y no cambia nada", () => {
          const b = nuevoBono();
          igual(b.validar(), false, "validar() sin saldo");
          igual(b.saldo, 0, "saldo");
          igual(b.viajes, 0, "viajes");
        }],
        ["historial guarda cada recarga y cada viaje", () => {
          const b = nuevoBono();
          b.recargar(10);
          b.validar();
          b.recargar(2);
          igual(b.historial.length, 2, "movimientos en el historial (la recarga fallida no cuenta)");
          igual(b.historial[0].tipo, "Recarga", "historial[0].tipo");
          igual(b.historial[0].importe, 10, "historial[0].importe");
          igual(b.historial[1].tipo, "Viaje", "historial[1].tipo");
          igual(b.historial[1].importe, -1.5, "historial[1].importe");
          comprobar(typeof b.historial[0].fecha === "string" && !Number.isNaN(Date.parse(b.historial[0].fecha)), "Cada movimiento lleva fecha en formato ISO");
        }],
        ["getter saldoTexto: \"8,50 €\"", () => {
          const b = nuevoBono();
          b.recargar(10);
          b.validar();
          comprobar(typeof b.saldoTexto !== "function", "saldoTexto es un getter: se usa sin paréntesis");
          igual(sinEspacioRaro(b.saldoTexto), "8,50 €", "saldoTexto");
        }],
        ["getter viajesRestantes: con 10 € quedan 6", () => {
          const b = nuevoBono();
          b.recargar(10);
          igual(b.viajesRestantes, 6, "viajesRestantes");
        }],
        ["getter tipo: \"General\"", () => igual(nuevoBono().tipo, "General", "tipo")],
        ["titular con menos de 3 letras lanza un error", () => {
          comprobar(lanza(() => new Bono("Al", "1234")), "new Bono(\"Al\", \"1234\") tendría que lanzar un error");
          const b = nuevoBono();
          comprobar(lanza(() => { b.titular = "  "; }), "b.titular = \"  \" tendría que lanzar un error (setter)");
          igual(b.titular, "Mario Ruiz", "titular después del intento fallido");
          b.titular = "  Mario Ruiz López ";
          igual(b.titular, "Mario Ruiz López", "titular (sin espacios a los lados)");
        }],
        ["El PIN es privado y se comprueba con comprobarPin()", () => {
          const b = nuevoBono();
          comprobar(!Object.values(b).includes("1234"), "El PIN se ve desde fuera: tiene que ser privado (#pin)");
          igual(b.comprobarPin("1234"), true, "comprobarPin(\"1234\")");
          igual(b.comprobarPin("0000"), false, "comprobarPin(\"0000\")");
        }],
        ["Un PIN que no son 4 cifras lanza un error", () => {
          comprobar(lanza(() => new Bono("Mario Ruiz", "12")), "new Bono(\"Mario Ruiz\", \"12\") tendría que lanzar un error");
          comprobar(lanza(() => new Bono("Mario Ruiz", "12a4")), "new Bono(\"Mario Ruiz\", \"12a4\") tendría que lanzar un error");
        }],
        ["cambiarPin() solo cambia con el PIN actual y uno nuevo de 4 cifras", () => {
          const b = nuevoBono();
          igual(b.cambiarPin("0000", "1111"), false, "cambiarPin(\"0000\", \"1111\")");
          igual(b.cambiarPin("1234", "12a4"), false, "cambiarPin(\"1234\", \"12a4\")");
          igual(b.cambiarPin("1234", "4321"), true, "cambiarPin(\"1234\", \"4321\")");
          igual(b.comprobarPin("4321"), true, "comprobarPin(\"4321\") después de cambiarlo");
        }],
        ["Bono.totalCreados cuenta los bonos que se crean", () => {
          const antes = Bono.totalCreados;
          comprobar(typeof antes === "number", "No existe la propiedad estática Bono.totalCreados");
          nuevoBono();
          nuevoBono();
          igual(Bono.totalCreados - antes, 2, "bonos contados al crear 2");
        }],
        ["Los métodos están en la clase, no copiados en cada bono", () => {
          const b = nuevoBono();
          for (const m of ["recargar", "validar", "precioViaje"]) {
            comprobar(!Object.hasOwn(b, m), `${m} está copiado en cada bono: escríbelo como método de la clase, no como propiedad con función flecha`);
          }
        }],
      ],
    },
    {
      titulo: "Parte 3 · BonoJoven (herencia)",
      existe: () => typeof BonoJoven === "function",
      falta: "Todavía no existe la clase BonoJoven en js/bono-joven.js",
      pruebas: [
        ["Existe BonoJoven y hereda de Bono", () => {
          comprobar(nuevoJoven() instanceof Bono, "Un BonoJoven tiene que ser también un Bono (extends)");
        }],
        ["Guarda la edad y su tipo es \"Joven\"", () => {
          const j = nuevoJoven();
          igual(j.edad, 19, "edad");
          igual(j.tipo, "Joven", "tipo");
          igual(j.titular, "Aitana Ríos", "titular (lo pone el constructor de Bono con super)");
        }],
        ["Con 26 años o más lanza un error", () => {
          comprobar(lanza(() => new BonoJoven("Aitana Ríos", "2468", 26)), "new BonoJoven(..., 26) tendría que lanzar un error");
          comprobar(!lanza(() => new BonoJoven("Aitana Ríos", "2468", 25)), "Con 25 años sí se puede");
        }],
        ["DESCUENTO estático y precioViaje() de 0,75 €", () => {
          igual(BonoJoven.DESCUENTO, 0.5, "BonoJoven.DESCUENTO");
          igual(nuevoJoven().precioViaje(), 0.75, "precioViaje()");
        }],
        ["validar() cobra 0,75 € sin reescribir validar()", () => {
          comprobar(!Object.hasOwn(BonoJoven.prototype, "validar"), "No reescribas validar(): ya lo heredas de Bono");
          const j = nuevoJoven();
          j.recargar(10);
          igual(j.validar(), true, "validar()");
          igual(j.saldo, 9.25, "saldo después de un viaje");
          igual(j.viajesRestantes, 12, "viajesRestantes");
        }],
      ],
    },
    {
      titulo: "Parte 4 · Guardar y recuperar",
      existe: () => typeof Bono === "function" && Object.hasOwn(Bono.prototype, "toJSON"),
      falta: "Todavía no existe toJSON() en la clase Bono",
      pruebas: [
        ["JSON.stringify(bono) guarda todos los datos", () => {
          const b = nuevoBono();
          b.recargar(10);
          const datos = JSON.parse(JSON.stringify(b));
          igual(datos.tipo, "General", "tipo");
          igual(datos.titular, "Mario Ruiz", "titular");
          igual(datos.pin, "1234", "pin");
          igual(datos.saldo, 10, "saldo");
          igual(datos.viajes, 0, "viajes");
          comprobar(Array.isArray(datos.historial) && datos.historial.length === 1, "historial (1 movimiento)");
        }],
        ["Bono.fromJSON() devuelve un Bono de verdad, con sus métodos", () => {
          comprobar(typeof Bono.fromJSON === "function", "No existe el método estático Bono.fromJSON()");
          const b = nuevoBono();
          b.recargar(20);
          b.validar();
          const otra = Bono.fromJSON(JSON.parse(JSON.stringify(b)));
          comprobar(otra instanceof Bono, "fromJSON() tiene que devolver un objeto creado con new Bono(...)");
          igual(otra.saldo, 18.5, "saldo recuperado");
          igual(otra.viajes, 1, "viajes recuperados");
          igual(otra.historial.length, 2, "movimientos recuperados");
          igual(otra.comprobarPin("1234"), true, "comprobarPin(\"1234\") en el bono recuperado");
          igual(otra.validar(), true, "validar() en el bono recuperado");
        }],
        ["Un BonoJoven vuelve como BonoJoven (con su edad y su precio)", () => {
          if (typeof BonoJoven !== "function") throw new Pendiente("Se comprueba cuando acabes la Parte 3");
          comprobar(typeof Bono.fromJSON === "function", "No existe el método estático Bono.fromJSON()");
          const j = nuevoJoven();
          j.recargar(5);
          const datos = JSON.parse(JSON.stringify(j));
          igual(datos.edad, 19, "edad en el JSON (toJSON de BonoJoven)");
          const otra = Bono.fromJSON(datos);
          comprobar(otra instanceof BonoJoven, "fromJSON() tiene que crear un BonoJoven cuando tipo es \"Joven\"");
          igual(otra.edad, 19, "edad recuperada");
          igual(otra.precioViaje(), 0.75, "precioViaje() del bono recuperado");
        }],
      ],
    },
  ];

  // ── Pasar las pruebas ──────────────────────────────────────
  const resultados = PARTES.map((parte) => {
    let disponible = false;
    try { disponible = parte.existe(); } catch { disponible = false; }
    return {
      titulo: parte.titulo,
      pruebas: parte.pruebas.map(([nombre, prueba]) => {
        if (!disponible) return { nombre, estado: "pend", pista: parte.falta };
        const restaurar = parte.foto ? parte.foto() : null;
        try {
          prueba();
          return { nombre, estado: "bien" };
        } catch (error) {
          return { nombre, estado: error instanceof Pendiente ? "pend" : "mal", pista: error.message };
        } finally {
          if (restaurar) restaurar();
        }
      }),
    };
  });

  // ── Pintar el panel ────────────────────────────────────────
  const todas = resultados.flatMap((r) => r.pruebas);
  const superadas = todas.filter((p) => p.estado === "bien").length;
  const iconos = { bien: "✓", mal: "✗", pend: "○" };

  const el = (etiqueta, clase, texto) => {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  };

  const barra = el("div", "p-barra");
  const relleno = el("span");
  relleno.style.width = `${(superadas / todas.length) * 100}%`;
  barra.append(relleno);

  panel.replaceChildren(
    el("h2", "", "Panel de pruebas"),
    el("p", "p-total", `${superadas} de ${todas.length} pruebas superadas`),
    barra,
    el("p", "p-nota", "Guarda tu archivo y recarga (F5) para volver a pasarlas."),
    ...resultados.map((r) => {
      const bien = r.pruebas.filter((p) => p.estado === "bien").length;
      const bloque = el("section", "p-parte");
      const titulo = el("h3", "", r.titulo);
      titulo.append(el("span", "", `${bien}/${r.pruebas.length}`));
      const lista = el("ul", "p-lista");
      for (const p of r.pruebas) {
        const li = el("li", p.estado);
        li.append(el("span", "p-icono", iconos[p.estado]), el("span", "", p.nombre));
        if (p.pista && (p.estado !== "pend" || p === r.pruebas[0] || r.pruebas[0].estado !== "pend")) li.append(el("span", "p-pista", p.pista));
        lista.append(li);
      }
      bloque.append(titulo, lista);
      return bloque;
    }),
  );
})();
