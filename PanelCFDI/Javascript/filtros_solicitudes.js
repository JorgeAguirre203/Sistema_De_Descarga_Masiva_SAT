function parsearFechaLocal(valor) {
    if (!valor) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        const [y, m, d] = valor.split('-').map(Number);
        return new Date(y, m - 1, d);
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {
        const [d, m, y] = valor.split('/').map(Number);
        return new Date(y, m - 1, d);
    }
    const f = new Date(valor);
    return Number.isNaN(f.getTime()) ? null : new Date(f.getFullYear(), f.getMonth(), f.getDate());
}

function obtenerRangoSolicitud(li) {
    if (li.dataset.desde || li.dataset.hasta) {
        return {
            ini: parsearFechaLocal(li.dataset.desde),
            fin: parsearFechaLocal(li.dataset.hasta)
        };
    }
    const match = (li.textContent || '').match(/del\s+(\d{2}\/\d{2}\/\d{4})\s+al\s+(\d{2}\/\d{2}\/\d{4})/i);
    if (!match) return { ini: null, fin: null };
    return {
        ini: parsearFechaLocal(match[1]),
        fin: parsearFechaLocal(match[2])
    };
}

function detectarCategoriaEstado(li) {
    const texto = (li.textContent || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const cls = li.classList;

    if (cls.contains('sol-err') || cls.contains('err') || /\berror\b/.test(texto)) {
        return 'err';
    }
    if (cls.contains('sol-pend') || cls.contains('pend') || texto.includes('en proceso') || texto.includes('pendiente')) {
        return 'pend';
    }

    // Detecta "Terminada (11 CFDI)" o cualquier cantidad > 0 de CFDI
    const matchCfdi = texto.match(/\((\d+)\s*cfdi\)/) || texto.match(/(\d+)\s*cfdi/);
    if (cls.contains('sol-con-cfdi') || cls.contains('con-cfdi') || (matchCfdi && Number(matchCfdi[1]) > 0)) {
        return 'con-cfdi';
    }

    if (cls.contains('sol-ok') || cls.contains('ok') || texto.includes('sin cfdi') || /\(0\s*cfdi\)/.test(texto) || texto.includes('terminada') || texto.includes('completada')) {
        return 'ok';
    }

    return '';
}
function filtrarSolicitudes() {
    const lista = document.getElementById('solicitudes');
    const vacio = document.getElementById('vacio-sol');
    const contador = document.getElementById('contador-sol');
    if (!lista) return;

    const desde = parsearFechaLocal(document.getElementById('sol-desde')?.value);
    const hasta = parsearFechaLocal(document.getElementById('sol-hasta')?.value);
    const estado = document.getElementById('sol-estado')?.value || '';

    const items = [...lista.querySelectorAll('li')];
    let visibles = 0;

    for (const li of items) {
        const { ini, fin } = obtenerRangoSolicitud(li);

        let coincideFecha = true;
        if (desde && fin && fin < desde) coincideFecha = false;
        if (desde && !fin && ini && ini < desde) coincideFecha = false;
        if (hasta && ini && ini > hasta) coincideFecha = false;
        if (hasta && !ini && fin && fin > hasta) coincideFecha = false;

        const catEstado = detectarCategoriaEstado(li);
        const coincideEstado = !estado || catEstado === estado;

        const mostrar = coincideFecha && coincideEstado;
        li.hidden = !mostrar;
        if (mostrar) visibles++;
    }

    if (contador) {
        contador.textContent = items.length ? `${visibles} de ${items.length}` : '';
    }

    if (vacio) {
        if (items.length === 0) {
            vacio.textContent = 'No hay solicitudes registradas.';
            vacio.style.display = 'block';
        } else if (visibles === 0) {
            vacio.textContent = 'No hay solicitudes que coincidan con las fechas o filtros seleccionados.';
            vacio.style.display = 'block';
        } else {
            vacio.style.display = 'none';
        }
    }
}

window.filtrarSolicitudes = filtrarSolicitudes;

['sol-desde', 'sol-hasta', 'sol-estado'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', filtrarSolicitudes);
    document.getElementById(id)?.addEventListener('input', filtrarSolicitudes);
});

document.getElementById('sol-limpiar')?.addEventListener('click', () => {
    ['sol-desde', 'sol-hasta', 'sol-estado'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    filtrarSolicitudes();
});

// Si #solicitudes se llena después o se actualiza por polling, re-aplica el filtro
const listaSolicitudes = document.getElementById('solicitudes');
if (listaSolicitudes) {
    const obs = new MutationObserver(() => filtrarSolicitudes());
    obs.observe(listaSolicitudes, { childList: true });
}

filtrarSolicitudes();