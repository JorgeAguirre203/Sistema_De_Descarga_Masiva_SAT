import { $, obtener } from './utils.js';
import { esc, dinero, fechaMx, claseTipo, claseEstado, claseVigencia } from './formato.js';
import { descargarPdfDesdeXml } from './nomina.js';

// DATOS DEL PANEL

let cfdis = [];

let solicitudes = [];

let info = {};

// CARGAR DATOS

export async function cargarDatos() {

    try {

        const [c, s, i] = await Promise.all([
            obtener('/Cfdi/Lista'),
            obtener('/Cfdi/Solicitudes'),
            obtener('/Cfdi/Info')
        ]);

        cfdis = c;
        solicitudes = s;
        info = i;

        pintar();

    } catch (e) {

        $('estado').textContent =
            'Error cargando datos: ' + e.message;

    }
}

// PINTAR INFORMACIÓN

export function pintar() {

    const receptores = [
        ...new Set(cfdis.map(c => c.receptor).filter(Boolean))
    ].sort();

    if ($('rfc')) {
        $('rfc').textContent =
            receptores.length > 1
                ? receptores.length + ' RFC'
                : (receptores[0] || info.rfc || '');
    }

    $('estado').textContent =
        info.estado || 'Sin información del proceso';

    $('r-total').textContent =
        (info.total ?? cfdis.length).toLocaleString('es-MX');

    $('r-proceso').textContent =
        solicitudes.filter(
            s => claseEstado(s.estado) === 'pend'
        ).length;

    $('r-ultima').textContent = info.ultima || '—';

    $('nav-cfdi').textContent = cfdis.length || '';

    $('nav-sol').textContent =
        $('r-proceso').textContent === '0'
            ? ''
            : $('r-proceso').textContent;

    // MESES DISPONIBLES

    const meses = [
        ...new Set(cfdis.map(c => c.fecha.slice(0, 7)))
    ].sort().reverse();

    const actual = $('mes').value;

    $('mes').innerHTML =
        '<option value="">Todos los meses</option>' +
        meses.map(
            m => `<option value="${m}">${m}</option>`
        ).join('');

    $('mes').value = actual;

    // RFC DISPONIBLES

    const rfcActual = $('rfcFiltro').value;

    $('rfcFiltro').innerHTML =
        '<option value="">Todos los RFC</option>' +
        receptores.map(
            r => `<option value="${esc(r)}">${esc(r)}</option>`
        ).join('');

    $('rfcFiltro').value =
        receptores.includes(rfcActual) ? rfcActual : '';

    $('rfcFiltro').hidden = receptores.length < 2;

    // TABLA DE CFDI

    $('filas').innerHTML =
        cfdis.map(c => `

            <tr
                data-mes="${esc(c.fecha.slice(0, 7))}"
                data-tipo="${esc(c.tipo)}"
                data-origen="${esc(c.origen)}"
                data-receptor="${esc(c.receptor)}">

                <td>
                    ${fechaMx(c.fecha)}
                </td>

                <td class="uuid">
                    ${esc(c.receptor)}
                </td>

                <td class="emisor">
                    <div class="emisor-celda">
                        <span class="avatar" aria-hidden="true">
                            ${esc((c.emisor || '?').trim().charAt(0).toUpperCase())}
                        </span>

                        <span>
                            ${esc(c.emisor)}
                            <small>${esc(c.rfc)}</small>
                        </span>
                    </div>
                </td>

                <td class="uuid">
                    ${esc(c.uuid)}
                </td>

                <td>
                    <span class="tag ${claseTipo(c.tipo)}">
                        ${esc(c.tipo)}
                    </span>
                </td>

                <td class="num">
                    ${dinero(c.total)}
                </td>

                <td>
                    <span class="tag ${claseVigencia(c.vigencia)}"
                          title="${c.consultado ? 'Consultado al SAT el ' + esc(c.consultado) : 'Aún no se consulta en el SAT'}">
                        ${esc(c.vigencia || 'Sin consultar')}
                    </span>
                    ${c.cancelacion
                ? `<small style="display:block">${esc(c.cancelacion)}</small>`
                : ''
            }
                </td>

                <td class="acc">

                    ${c.xml
                ? `<a
                                href="${esc(c.xml)}"
                                target="_blank"
                                rel="noopener">XML</a>`
                : ''
            }

                    ${c.xml
                ? `<a
                                href="#"
                                class="btn-pdf-cfdi"
                                data-xml="${esc(c.xml)}">PDF</a>`
                : (c.pdf
                    ? `<a
                                    href="${esc(c.pdf)}"
                                    target="_blank"
                                    rel="noopener">PDF</a>`
                    : '')
            }

                </td>

            </tr>

        `).join('');

    // SOLICITUDES SAT

    $('solicitudes').innerHTML =
        solicitudes.map(s => `

            <li class="sol-${claseEstado(s.estado)}">

                <span>

                    <strong>
                        Solicitud ${esc(s.id)}
                    </strong>

                    <small>
                        del ${fechaMx(s.desde)}
                        al ${fechaMx(s.hasta)}
                    </small>

                </span>

                <span class="tag ${claseEstado(s.estado)}">
                    ${esc(s.estado)}
                </span>

            </li>

        `).join('');

    // MENSAJE DE SOLICITUDES VACÍAS

    $('vacio-sol').style.display =
        solicitudes.length ? 'none' : 'block';

    // APLICAR FILTROS

    filtrar();

}

// FILTRAR CFDI

function filtrar() {

    const t = $('buscar').value.trim().toLowerCase();

    const filas = [
        ...document.querySelectorAll('#filas tr')
    ];

    let n = 0;

    filas.forEach(f => {

        const ok =
            f.textContent.toLowerCase().includes(t)

            && (
                !$('mes').value ||
                f.dataset.mes === $('mes').value
            )

            && (
                !$('tipo').value ||
                f.dataset.tipo === $('tipo').value
            )

            && (
                !$('origen').value ||
                f.dataset.origen === $('origen').value
            )

            && (
                !$('rfcFiltro').value ||
                f.dataset.receptor === $('rfcFiltro').value
            );

        f.hidden = !ok;

        if (ok) n++;

    });

    $('vacio').textContent =
        cfdis.length
            ? 'No hay comprobantes con esos filtros. Cambia la búsqueda o el mes.'
            : 'Aún no hay comprobantes descargados.';

    $('vacio').style.display =
        n ? 'none' : 'block';

    $('contador').textContent =
        n === cfdis.length
            ? n + (n === 1 ? ' comprobante' : ' comprobantes')
            : n + ' de ' + cfdis.length;

}

// EVENTOS DE FILTROS

['buscar', 'mes', 'tipo', 'origen', 'rfcFiltro']
    .forEach(id =>
        $(id).addEventListener('input', filtrar)
    );

// GENERAR PDF DIRECTAMENTE DESDE COMPROBANTES

$('filas').addEventListener('click', async (e) => {

    const boton = e.target.closest('.btn-pdf-cfdi');

    if (!boton) return;

    e.preventDefault();

    if (boton.dataset.generando === 'true') return;

    const textoOriginal = boton.textContent;

    boton.dataset.generando = 'true';
    boton.textContent = 'Generando...';
    boton.setAttribute('aria-disabled', 'true');
    boton.style.pointerEvents = 'none';

    try {

        const urlXml = boton.dataset.xml;

        if (!urlXml) {
            throw new Error('No se encontró la dirección del XML.');
        }

        const respuesta = await fetch(urlXml, {
            credentials: 'same-origin'
        });

        if (!respuesta.ok) {
            throw new Error(
                `No se pudo obtener el XML (HTTP ${respuesta.status}).`
            );
        }

        const xml = await respuesta.text();

        if (!xml.trim()) {
            throw new Error('El servidor devolvió un XML vacío.');
        }

        // Recuperar la configuración de privacidad del conversor.

        const ocultar =
            document.getElementById('npOcultar')?.checked ?? false;

        // UTILIZAR EL CONVERSOR PDF EXISTENTE

        await descargarPdfDesdeXml(xml, ocultar);

        boton.textContent = 'PDF listo';

        window.setTimeout(() => {
            if (boton.isConnected) {
                boton.textContent = textoOriginal;
            }
        }, 1800);

    } catch (error) {

        console.error(
            'Error al generar PDF desde Comprobantes:',
            error
        );

        alert(
            'No se pudo generar el PDF: ' +
            (error.message || 'Error inesperado.')
        );

        boton.textContent = textoOriginal;

    } finally {

        delete boton.dataset.generando;

        boton.removeAttribute('aria-disabled');

        boton.style.pointerEvents = '';

    }

});