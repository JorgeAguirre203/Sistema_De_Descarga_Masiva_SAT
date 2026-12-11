import { $ } from './utils.js';

// AYUDA: botón arriba a la derecha + recorrido guiado por la app.
//
// Cómo editar el tutorial: cada objeto de PASOS es una pantalla del recorrido.
//   seccion : etiqueta pequeña de la tarjeta
//   titulo  : título de la tarjeta
//   texto   : explicación (admite <b>)
//   vista   : (opcional) vista a abrir antes: resumen, comprobantes, solicitudes, config, nomina
//   tab     : (opcional) id de la pestaña de Configuración a abrir
//   target  : (opcional) selector CSS del elemento a resaltar. Puede ser una lista:
//             se usa el primero que esté visible. Sin target, la tarjeta sale al centro.
//   pos     : (opcional) lado preferido de la tarjeta: right, left, top, bottom

const CLAVE_VISTO = 'panelcfdi.ayuda.visto';

const PASOS = [
    {
        seccion: 'Introducción',
        titulo: 'Bienvenido a Cfdi Manager',
        texto: 'Este recorrido te enseña a dejar funcionando la descarga automática de tus CFDI del SAT. Primero configuras tu RFC y tu FIEL; después el panel trabaja solo y tú solo consultas los resultados. Puedes avanzar con los botones o con las flechas del teclado.'
    },
    {
        seccion: 'Navegación',
        titulo: 'Barra lateral',
        target: '.lateral .nav',
        pos: 'right',
        texto: 'Desde aquí cambias de sección: <b>Resumen</b>, <b>Comprobantes</b>, <b>Solicitudes al SAT</b>, <b>Configuración</b> y <b>Exportar PDF</b>. El primer botón alterna entre modo claro y oscuro. Pasa el mouse sobre la barra para ver los nombres, o fíjala con la chincheta.'
    },
    {
        seccion: 'Configuración',
        titulo: 'Da de alta tu RFC',
        vista: 'config',
        tab: 'tab-fechas',
        target: '#panel-fechas .fecha-nueva',
        pos: 'top',
        texto: 'Escribe el RFC del contribuyente, elige desde qué fecha quieres descargar CFDI y pulsa <b>Agregar</b>. Este es el primer paso: sin un RFC dado de alta, el servicio no tiene nada que pedir. Para quitar uno, escríbelo en la caja de abajo y usa <b>Eliminar RFC</b>; se borran su fecha y los datos de su FIEL.'
    },
    {
        seccion: 'Configuración',
        titulo: 'Fecha e intervalo de cada RFC',
        vista: 'config',
        tab: 'tab-fechas',
        target: ['#tablaFechas', '#vacio-fechas'],
        pos: 'top',
        texto: 'Cada RFC agregado aparece aquí con la fecha desde la que se buscan sus CFDI (recibidos, emitidos y solicitante). <b>Aplicar</b> guarda la fecha que elegiste, <b>Hoy</b> busca solo de hoy en adelante y <b>Guardar intervalo</b> fija el intervalo de búsqueda en días (de 1 a 365).'
    },
    {
        seccion: 'Configuración',
        titulo: 'Sube tu FIEL',
        vista: 'config',
        tab: 'tab-fiel',
        target: '#panel-fiel .fiel-form',
        pos: 'right',
        texto: 'La FIEL es lo que permite firmar las solicitudes al SAT. Elige el RFC, selecciona el archivo <b>.cer</b> y el <b>.key</b>, escribe la contraseña de la clave privada y pulsa <b>Subir FIEL</b>. Debe estar vigente y su RFC ya dado de alta en la pestaña anterior. Cuando todo sale bien, abajo verás “FIEL lista”.'
    },
    {
        seccion: 'Configuración',
        titulo: 'Intervalos del servicio',
        vista: 'config',
        tab: 'tab-intervalos',
        target: '#panel-intervalos .tabla',
        pos: 'bottom',
        texto: 'Aquí defines cada cuántas <b>horas</b> se repite cada proceso del servicio: <b>Recibidos</b>, <b>Emitidos</b>, <b>Pendientes</b> y <b>Vigentes</b>. Escribe un número de 1 a 1440 y pulsa <b>Aplicar</b> en esa columna.'
    },
    {
        seccion: 'Resumen',
        titulo: 'Así va la descarga',
        vista: 'resumen',                                                                            
        target: '.resumen',
        pos: 'bottom',
        texto: 'Un vistazo rápido: cuántos CFDI se han descargado, cuántas solicitudes siguen en proceso en el SAT y cuándo fue la última descarga. Se actualiza solo cada 30 segundos, y cada tarjeta te lleva a su sección.'
    },
    {
        seccion: 'Resumen',
        titulo: 'Cómo funciona',
        vista: 'resumen',
        target: '#comoFunciona',
        pos: 'top',
        texto: 'Una animación que explica el proceso completo: se pide al SAT, se revisa el estado, se descarga el paquete y los CFDI aparecen en el panel. Usa <b>Pausar</b> y <b>Repetir</b> para verla con calma.'
    },
    {
        seccion: 'Solicitudes',
        titulo: 'Solicitudes al SAT',
        vista: 'solicitudes',
        target: '#vista-solicitudes',
        pos: 'bottom',
        texto: 'Cada solicitud hecha al SAT aparece como una fila con su estado: en proceso (azul), terminada (verde) o con error (rojo). El SAT puede tardar en responder, así que es normal ver solicitudes en proceso durante un rato.'
    },
    {
        seccion: 'Comprobantes',
        titulo: 'Busca y filtra',
        vista: 'comprobantes',
        target: '#vista-comprobantes .filtros',
        pos: 'bottom',
        texto: 'Busca por emisor, RFC o UUID y filtra por mes, por tipo (Ingreso, Egreso, Pago, Nómina o Traslado) y por recibidos o emitidos. El contador junto al título te dice cuántos comprobantes coinciden.'
    },
    {
        seccion: 'Comprobantes',
        titulo: 'Abre tus archivos',
        vista: 'comprobantes',
        target: '#vista-comprobantes thead',
        pos: 'bottom',
        texto: 'Cada fila es un CFDI. En las últimas dos columnas encuentras el enlace al <b>XML</b> original y al <b>PDF</b> de cada comprobante.'
    },
    {
        seccion: 'Exportar PDF',
        titulo: 'Convierte un XML a PDF',
        vista: 'nomina',
        target: '#npZona',
        pos: 'bottom',
        texto: 'Arrastra aquí uno o varios XML (CFDI o recibos de nómina) y se descarga su PDF. Si marcas <b>Ocultar CURP, NSS y cuenta bancaria</b>, solo se muestran los últimos 4 dígitos. Todo se procesa en tu navegador.'
    },
    {
        seccion: 'Navegación',
        titulo: 'Estado del proceso',
        target: '.lateral .estado',
        pos: 'right',
        texto: 'Aquí abajo se muestra lo que reporta el servicio en segundo plano. Con la barra contraída solo ves el punto verde; pasa el mouse para leer el mensaje. Si dice “Sin información del proceso”, el servicio todavía no ha reportado actividad.'
    },
    {
        seccion: 'Listo',
        titulo: 'Eso es todo',
        texto: 'Ya sabes configurar un RFC, subir su FIEL y revisar los resultados. Si necesitas repasar algo, pulsa <b>Ayuda</b> arriba a la derecha y el recorrido empieza de nuevo.'
    }
];

const ICONO_AYUDA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/></svg>';
const ICONO_CERRAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

let boton, capa, foco, tarjeta;
let elSeccion, elTitulo, elTexto, elBarra, elCuenta, btnAtras, btnSig, btnCerrar;

let activo = false;
let indice = 0;
let vistaPrevia = null;
let tabPrevia = null;
let focoPrevio = null;
let temporizador = 0;

const esMovil = () => matchMedia('(max-width: 640px)').matches;
const limitar = (v, min, max) => Math.max(min, Math.min(v, max));
const dosFrames = () => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));


// ---------- Construcción ----------

function crearBoton() {
    boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn-ayuda';
    boton.title = 'Ayuda: recorrido por la aplicación';
    boton.setAttribute('aria-label', 'Ayuda: recorrido por la aplicación');
    boton.setAttribute('aria-haspopup', 'dialog');
    boton.innerHTML = ICONO_AYUDA + '<span>Ayuda</span>';

    try {
        if (!localStorage.getItem(CLAVE_VISTO)) boton.classList.add('nuevo');
    } catch (e) { }

    boton.addEventListener('click', abrir);
    document.body.appendChild(boton);
}

function crearCapa() {
    capa = document.createElement('div');
    capa.className = 'ayuda-capa';
    capa.hidden = true;
    capa.innerHTML = `
        <div class="ayuda-bloqueo"></div>
        <div class="ayuda-foco"></div>
        <div class="ayuda-tarjeta" role="dialog" aria-modal="true" aria-labelledby="ayudaTitulo" aria-describedby="ayudaTexto">
            <div class="ayuda-cab">
                <span class="ayuda-seccion" id="ayudaSeccion"></span>
                <button type="button" class="ayuda-cerrar" id="ayudaCerrar" aria-label="Cerrar tutorial" title="Cerrar tutorial">${ICONO_CERRAR}</button>
            </div>
            <h3 id="ayudaTitulo"></h3>
            <p id="ayudaTexto" aria-live="polite"></p>
            <div class="ayuda-progreso" aria-hidden="true"><i></i></div>
            <div class="ayuda-pie">
                <span class="ayuda-cuenta" id="ayudaCuenta"></span>
                <div class="ayuda-botones">
                    <button type="button" class="btn btn-secundario" id="ayudaAtras">Atrás</button>
                    <button type="button" class="btn btn-principal" id="ayudaSig">Siguiente</button>
                </div>
            </div>
        </div>`;
    document.body.appendChild(capa);

    foco = capa.querySelector('.ayuda-foco');
    tarjeta = capa.querySelector('.ayuda-tarjeta');
    elSeccion = $('ayudaSeccion');
    elTitulo = $('ayudaTitulo');
    elTexto = $('ayudaTexto');
    elCuenta = $('ayudaCuenta');
    elBarra = capa.querySelector('.ayuda-progreso i');
    btnAtras = $('ayudaAtras');
    btnSig = $('ayudaSig');
    btnCerrar = $('ayudaCerrar');

    btnAtras.addEventListener('click', () => ir(indice - 1));
    btnSig.addEventListener('click', () => (indice === PASOS.length - 1 ? cerrar() : ir(indice + 1)));
    btnCerrar.addEventListener('click', cerrar);

    // Durante el recorrido la página de atrás no se desplaza con la rueda ni con el dedo
    capa.addEventListener('wheel', e => e.preventDefault(), { passive: false });
    capa.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}


// ---------- Abrir / cerrar ----------

function abrir() {
    if (activo) return;
    if (!capa) crearCapa();

    activo = true;
    focoPrevio = document.activeElement;
    vistaPrevia = document.querySelector('.nav-item.activo')?.dataset.vista || null;
    tabPrevia = document.querySelector('#vista-config .tab.activa');

    try { localStorage.setItem(CLAVE_VISTO, '1'); } catch (e) { }
    boton.classList.remove('nuevo');

    capa.classList.remove('animar');
    capa.hidden = false;

    ir(0);
}

function cerrar() {
    if (!activo) return;
    activo = false;
    clearTimeout(temporizador);
    capa.hidden = true;

    // Deja la app como estaba antes del recorrido
    if (tabPrevia && !tabPrevia.classList.contains('activa')) tabPrevia.click();

    if (vistaPrevia) {
        const vista = $('vista-' + vistaPrevia);
        const nav = document.querySelector('.nav-item[data-vista="' + vistaPrevia + '"]');
        if (vista && vista.hidden && nav) nav.click();
    }

    if (focoPrevio && document.contains(focoPrevio)) focoPrevio.focus();
}


// ---------- Pasos ----------

async function ir(i) {
    indice = limitar(i, 0, PASOS.length - 1);
    const p = PASOS[indice];

    preparar(p);
    pintar(p);

    await dosFrames();
    if (!activo) return;

    const el = resolver(p);
    if (el) enfocar(el);

    posicionar();
    capa.classList.add('animar');

    // Reajuste por si algo terminó de cargar (fuentes, tablas)
    clearTimeout(temporizador);
    temporizador = setTimeout(posicionar, 200);

    btnSig.focus({ preventScroll: true });
}

// Abre la vista y la pestaña que necesita el paso
function preparar(p) {
    if (p.vista) {
        const vista = $('vista-' + p.vista);
        const nav = document.querySelector('.nav-item[data-vista="' + p.vista + '"]');
        if (vista && vista.hidden && nav) nav.click();
    }

    if (p.tab) {
        const tab = $(p.tab);
        if (tab && !tab.classList.contains('activa')) tab.click();
    }
}

function pintar(p) {
    const ultimo = indice === PASOS.length - 1;

    elSeccion.textContent = p.seccion;
    elTitulo.textContent = p.titulo;
    elTexto.innerHTML = p.texto;
    elCuenta.textContent = (indice + 1) + ' de ' + PASOS.length;
    elBarra.style.width = ((indice + 1) / PASOS.length * 100) + '%';

    btnAtras.hidden = indice === 0;
    btnSig.textContent = ultimo ? 'Terminar' : indice === 0 ? 'Empezar' : 'Siguiente';
}

// Primer elemento de la lista que exista y se vea; si no hay, el paso sale centrado
function resolver(p) {
    if (!p.target) return null;

    const selectores = Array.isArray(p.target) ? p.target : [p.target];

    for (const s of selectores) {
        const el = document.querySelector(s);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return el;
    }
    return null;
}

// Desplaza la página para que el elemento quede a la vista
function enfocar(el) {
    if (el.closest('.lateral')) return;   // la barra lateral es fija

    const alto = el.getBoundingClientRect().height;

    if (esMovil()) {
        el.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
        window.scrollBy({ top: -170, behavior: 'instant' });   // deja libre la franja superior
        return;
    }

    if (alto > innerHeight * 0.65) {
        el.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
        window.scrollBy({ top: -80, behavior: 'instant' });
    } else {
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    }
}


// ---------- Posición del foco y de la tarjeta ----------

function posicionar() {
    if (!activo) return;

    const p = PASOS[indice];
    const el = resolver(p);
    const vw = innerWidth;
    const vh = innerHeight;
    const movil = esMovil();

    tarjeta.classList.toggle('ayuda-hoja', movil);

    // Sin elemento: todo oscuro y la tarjeta al centro
    if (!el) {
        foco.classList.add('sin-objetivo');
        foco.style.left = (vw / 2) + 'px';
        foco.style.top = (vh / 2) + 'px';
        foco.style.width = '0px';
        foco.style.height = '0px';

        if (movil) {
            tarjeta.style.left = tarjeta.style.top = '';
        } else {
            tarjeta.style.left = Math.round((vw - tarjeta.offsetWidth) / 2) + 'px';
            tarjeta.style.top = Math.round((vh - tarjeta.offsetHeight) / 2) + 'px';
        }
        return;
    }

    const r = el.getBoundingClientRect();
    const m = 8;   // aire alrededor del elemento resaltado
    const caja = { left: r.left - m, top: r.top - m, width: r.width + m * 2, height: r.height + m * 2 };

    foco.classList.remove('sin-objetivo');
    foco.style.left = caja.left + 'px';
    foco.style.top = caja.top + 'px';
    foco.style.width = caja.width + 'px';
    foco.style.height = caja.height + 'px';

    if (movil) {
        tarjeta.style.left = tarjeta.style.top = '';
        return;
    }

    const w = tarjeta.offsetWidth;
    const h = tarjeta.offsetHeight;
    const hueco = 14;
    const margen = 12;

    const centroY = limitar(caja.top + caja.height / 2 - h / 2, margen, vh - h - margen);
    const centroX = limitar(caja.left + caja.width / 2 - w / 2, margen, vw - w - margen);

    const opciones = {
        right: { left: caja.left + caja.width + hueco, top: centroY },
        left: { left: caja.left - hueco - w, top: centroY },
        bottom: { left: centroX, top: caja.top + caja.height + hueco },
        top: { left: centroX, top: caja.top - hueco - h }
    };

    const cabe = o =>
        o.left >= margen && o.top >= margen &&
        o.left + w <= vw - margen && o.top + h <= vh - margen;

    const orden = [...new Set([p.pos, 'right', 'bottom', 'left', 'top'].filter(Boolean))];
    let elegida = orden.map(k => opciones[k]).find(cabe);

    // Si no cabe en ningún lado, va abajo al centro de la pantalla
    if (!elegida) elegida = { left: Math.round((vw - w) / 2), top: vh - h - 20 };

    tarjeta.style.left = Math.round(elegida.left) + 'px';
    tarjeta.style.top = Math.round(elegida.top) + 'px';
}


// ---------- Teclado y tamaño de ventana ----------

document.addEventListener('keydown', e => {
    if (!activo) return;

    if (e.key === 'Escape') {
        e.preventDefault();
        cerrar();
    }
    else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (indice < PASOS.length - 1) ir(indice + 1);
    }
    else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (indice > 0) ir(indice - 1);
    }
    else if (e.key === 'Tab') {
        // El foco se queda dentro de la tarjeta
        const botones = [btnCerrar, btnAtras, btnSig].filter(b => !b.hidden);
        const primero = botones[0];
        const ultimo = botones[botones.length - 1];

        if (e.shiftKey && document.activeElement === primero) {
            e.preventDefault();
            ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
            e.preventDefault();
            primero.focus();
        } else if (!tarjeta.contains(document.activeElement)) {
            e.preventDefault();
            btnSig.focus();
        }
    }
});

window.addEventListener('resize', () => { if (activo) posicionar(); });


crearBoton();