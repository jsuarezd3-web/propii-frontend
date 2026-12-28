/* kyc-form.js — formulario de datos obligatorios del trabajador.
   Lo usan alta.html (alta por un socio) y dashboard.html (trabajadores que ya existían).
   Uso: const f = KycForm.render(contenedor, faltantes, estados); ... const datos = f.leer(); // null si hay error */
(function () {
  const CAMPOS = {
    first_name:       { label: 'Nombre(s)', type: 'text', ph: 'Ej. Ana' },
    last_name:        { label: 'Apellidos', type: 'text', ph: 'Ej. López Ruiz' },
    phone:            { label: 'Teléfono (10 dígitos)', type: 'tel', ph: '81 1234 5678' },
    fecha_nacimiento: { label: 'Fecha de nacimiento', type: 'date' },
    calle:            { label: 'Calle', type: 'text', ph: 'Ej. Av. Constitución' },
    numero_exterior:  { label: 'Número exterior', type: 'text', ph: '123' },
    colonia:          { label: 'Colonia', type: 'text', ph: 'Centro' },
    ciudad:           { label: 'Ciudad o municipio', type: 'text', ph: 'Monterrey' },
    estado:           { label: 'Estado', type: 'select' },
    codigo_postal:    { label: 'Código postal', type: 'text', ph: '64000', inputmode: 'numeric' },
    clabe:            { label: 'CLABE interbancaria (18 dígitos)', type: 'text', ph: '18 dígitos', inputmode: 'numeric' },
    rfc:              { label: 'RFC con homoclave (13 caracteres)', type: 'text', ph: 'GALO900101AB1' },
  };

  function validarCLABE(c) {
    if (!/^\d{18}$/.test(c)) return 'La CLABE debe tener exactamente 18 dígitos.';
    const f = [3, 7, 1]; let s = 0;
    for (let i = 0; i < 17; i++) s += (parseInt(c[i]) * f[i % 3]) % 10;
    return (10 - (s % 10)) % 10 === parseInt(c[17]) ? null : 'La CLABE no es válida, verifica que esté correcta.';
  }
  function edad(fecha) {
    const n = new Date(fecha + 'T00:00:00'), h = new Date();
    let e = h.getFullYear() - n.getFullYear();
    if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) e--;
    return e;
  }
  const VALIDAR = {
    phone: v => v.replace(/\D/g, '').replace(/^52(?=\d{10}$)/, '').length === 10 ? null : 'El teléfono debe tener 10 dígitos.',
    fecha_nacimiento: v => edad(v) >= 18 ? null : 'Debes ser mayor de edad para recibir propinas en Propii.',
    codigo_postal: v => /^\d{5}$/.test(v) ? null : 'El código postal debe tener exactamente 5 dígitos.',
    clabe: v => validarCLABE(v.replace(/\s/g, '')),
    rfc: v => /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/i.test(v) ? null : 'El RFC debe tener 13 caracteres, con homoclave. Ejemplo: GALO900101AB1',
  };

  function render(cont, faltantes, estados) {
    cont.innerHTML = '';
    faltantes.forEach(campo => {
      const def = CAMPOS[campo]; if (!def) return;
      const g = document.createElement('div'); g.className = 'input-group';
      const l = document.createElement('label'); l.textContent = def.label; l.htmlFor = 'kyc-' + campo;
      let el;
      if (def.type === 'select') {
        el = document.createElement('select');
        el.innerHTML = '<option value="">Selecciona tu estado</option>';
        (estados || []).forEach(e => { const o = document.createElement('option'); o.value = e; o.textContent = e; el.appendChild(o); });
      } else {
        el = document.createElement('input'); el.type = def.type;
        if (def.ph) el.placeholder = def.ph;
        if (def.inputmode) el.inputMode = def.inputmode;
      }
      el.id = 'kyc-' + campo;
      g.appendChild(l); g.appendChild(el); cont.appendChild(g);
      if (campo === 'numero_exterior') {
        const gi = document.createElement('div'); gi.className = 'input-group';
        gi.innerHTML = '<label for="kyc-numero_interior">Número interior (opcional)</label><input type="text" id="kyc-numero_interior" placeholder="Ej. 4B">';
        cont.appendChild(gi);
      }
    });
    return {
      leer(errEl) {
        const datos = {};
        for (const campo of faltantes) {
          const el = document.getElementById('kyc-' + campo); if (!el) continue;
          const v = el.value.trim();
          if (!v) { errEl.textContent = 'Falta: ' + CAMPOS[campo].label + '.'; el.focus(); return null; }
          const e = VALIDAR[campo] && VALIDAR[campo](v);
          if (e) { errEl.textContent = e; el.focus(); return null; }
          datos[campo] = campo === 'rfc' ? v.toUpperCase() : (campo === 'clabe' ? v.replace(/\s/g, '') : v);
        }
        const ni = document.getElementById('kyc-numero_interior');
        if (ni && ni.value.trim()) datos.numero_interior = ni.value.trim();
        errEl.textContent = '';
        return datos;
      }
    };
  }

  function mensajeError(data) {
    if (!data) return 'Ocurrió un error. Intenta de nuevo.';
    if (typeof data.detail === 'string') return data.detail;
    if (data.detail && data.detail.mensaje) return data.detail.mensaje;
    return 'Revisa tus datos e intenta de nuevo.';
  }

  window.KycForm = { render, mensajeError, validarCLABE };
})();
