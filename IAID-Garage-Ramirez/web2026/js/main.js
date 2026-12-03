/* ==========================================================================
   GARAGE RAMÍREZ — INTERACTIVIDAD LIGERA, ACCESIBILIDAD Y GUANTERA DIGITAL
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Menú Desplegable Móvil
  const btnMenu = document.getElementById('btnMenuMovil');
  const navMovil = document.getElementById('navMovil');

  if (btnMenu && navMovil) {
    btnMenu.addEventListener('click', () => {
      const estaAbierto = navMovil.classList.toggle('abierto');
      btnMenu.setAttribute('aria-expanded', estaAbierto);
    });
  }

  // 2. Sistema de Pestañas (Tabs) para Servicios y Preguntas Frecuentes
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const objetivo = btn.dataset.tab;

      tabBtns.forEach(b => {
        b.classList.remove('activo');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => {
        p.classList.remove('activo');
        p.hidden = true;
      });

      btn.classList.add('activo');
      btn.setAttribute('aria-selected', 'true');
      const panelActivo = document.getElementById(`panel-${objetivo}`);
      if (panelActivo) {
        panelActivo.classList.add('activo');
        panelActivo.hidden = false;
      }
    });
  });

  // 3. Visor Único Interactivo Antes / Después + Selector de Casos
  const rangoSlider = document.getElementById('rangoSlider');
  const antesWrapper = document.getElementById('antesWrapper');
  const lineaDivisoria = document.getElementById('lineaDivisoria');
  const imgAntes = document.getElementById('imgAntes');
  const imgDespues = document.getElementById('imgDespues');
  const pieFotoCaso = document.getElementById('pieFotoCaso');
  const casoBtns = document.querySelectorAll('.caso-btn');

  const ajustarAnchoAntes = () => {
    const contenedor = document.getElementById('comparadorSlider');
    if (contenedor && imgAntes) {
      imgAntes.style.width = `${contenedor.offsetWidth}px`;
    }
  };
  window.addEventListener('resize', ajustarAnchoAntes);
  ajustarAnchoAntes();

  if (rangoSlider && antesWrapper && lineaDivisoria) {
    rangoSlider.addEventListener('input', (e) => {
      const valor = e.target.value;
      antesWrapper.style.width = `${valor}%`;
      lineaDivisoria.style.left = `${valor}%`;
    });
  }

  const casosReales = [
    {
      antes: 'assets/img/caso-toyota-antes.webp',
      despues: 'assets/img/caso-toyota-despues.webp',
      descripcion: 'Toyota · Reparación estructural de costado, colorimetría exacta y acabado en horno presurizado.'
    },
    {
      antes: 'assets/img/caso-bmw-antes.webp',
      despues: 'assets/img/caso-bmw-despues.webp',
      descripcion: 'BMW · Reconstrucción frontal, pintura PPG y calibración electrónica de sensores delanteros.'
    },
    {
      antes: 'assets/img/caso-volvo-antes.webp',
      despues: 'assets/img/caso-volvo-despues.webp',
      descripcion: 'Volvo · Enderezado posterior, alineación milimétrica y verificación de sistemas ADAS.'
    }
  ];

  casoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.caso, 10);
      const caso = casosReales[idx];
      if (!caso) return;

      casoBtns.forEach(b => b.classList.remove('activo'));
      btn.classList.add('activo');

      imgAntes.src = caso.antes;
      imgDespues.src = caso.despues;
      pieFotoCaso.textContent = caso.descripcion;

      rangoSlider.value = 50;
      antesWrapper.style.width = '50%';
      lineaDivisoria.style.left = '50%';
    });
  });

// 4. Guantera Digital Bimodo (Guardar Perfil vs. Orden de Valoración)
  const STORAGE_KEY = 'gr_perfil_vehiculo_v1';
  const DISMISSED_KEY = 'gr_banner_omitido_v1';

  const modal = document.getElementById('modalValoracion');
  const btnsAbrirValoracion = document.querySelectorAll('[data-abrir-modal]');
  const btnsAbrirGuantera = document.querySelectorAll('[data-abrir-guantera]');
  const btnCerrar = document.getElementById('btnCerrarModal');
  const formValoracion = document.getElementById('formValoracion');

  const modalSubtitulo = modal ? modal.querySelector('.modal-cabecera .subtitulo-rojo') : null;
  const modalTitulo = modal ? modal.querySelector('.modal-cabecera h3') : null;
  const grupoDetalleDano = document.getElementById('grupoDetalleDano');
  const notaModal = document.getElementById('notaModalValoracion');
  const btnSubmitModal = document.getElementById('btnSubmitModal');

  const inputNombre = document.getElementById('clienteNombre');
  const inputVehiculo = document.getElementById('vehiculoDatos');
  const inputPlaca = document.getElementById('vehiculoPlaca');
  const selectSeguro = document.getElementById('tipoSeguro');
  const inputDetalle = document.getElementById('detalleDano');

  const bannerGuantera = document.getElementById('bannerPerfilRapido');
  const btnConfigurarGuantera = document.getElementById('btnConfigurarGuantera');
  const btnOmitirGuantera = document.getElementById('btnOmitirGuantera');

  let modoActual = 'valoracion'; // 'valoracion' | 'guantera'

  const obtenerPerfilGuardado = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  if (bannerGuantera && !obtenerPerfilGuardado() && !localStorage.getItem(DISMISSED_KEY)) {
    setTimeout(() => {
      bannerGuantera.hidden = false;
    }, 2500);
  }

  if (btnOmitirGuantera && bannerGuantera) {
    btnOmitirGuantera.addEventListener('click', () => {
      bannerGuantera.hidden = true;
      localStorage.setItem(DISMISSED_KEY, '1');
    });
  }

  const abrirModal = (modo = 'valoracion') => {
    if (!modal || typeof modal.showModal !== 'function') return;
    modoActual = modo;

    const perfil = obtenerPerfilGuardado();
    let avisoExistente = document.getElementById('avisoVerificacionModal');

    // Configurar textos y visibilidad según el modo
    if (modo === 'guantera') {
      if (modalSubtitulo) modalSubtitulo.textContent = 'GUANTERA DIGITAL';
      if (modalTitulo) modalTitulo.textContent = perfil ? 'Datos de su vehículo guardados' : 'Guarde los datos de su vehículo';
      if (grupoDetalleDano) grupoDetalleDano.hidden = true;
      if (notaModal) notaModal.textContent = 'Al presionar el botón, sus datos quedarán guardados en este dispositivo para agilizar cualquier gestión futura.';
      if (btnSubmitModal) btnSubmitModal.textContent = perfil ? 'Actualizar datos guardados' : 'Guardar datos en este dispositivo';
    } else {
      if (modalSubtitulo) modalSubtitulo.textContent = 'ORDEN DE VALORACIÓN';
      if (modalTitulo) modalTitulo.textContent = 'Agende la valoración de su vehículo';
      if (grupoDetalleDano) grupoDetalleDano.hidden = false;
      if (notaModal) notaModal.textContent = 'Al presionar el botón, sus datos quedarán guardados en este dispositivo y se abrirá WhatsApp para adjuntar fotografías.';
      if (btnSubmitModal) btnSubmitModal.textContent = 'Continuar a WhatsApp para enviar fotos';
    }

    // Cargar datos si ya existen en localStorage
    if (perfil) {
      if (inputNombre) inputNombre.value = perfil.nombre || '';
      if (inputVehiculo) inputVehiculo.value = perfil.vehiculo || '';
      if (inputPlaca) inputPlaca.value = perfil.placa || '';
      if (selectSeguro && perfil.seguro) selectSeguro.value = perfil.seguro;

      if (!avisoExistente && formValoracion) {
        avisoExistente = document.createElement('div');
        avisoExistente.id = 'avisoVerificacionModal';
        avisoExistente.className = 'aviso-verificacion-datos';
        avisoExistente.setAttribute('role', 'status');
        avisoExistente.setAttribute('aria-live', 'polite');
        avisoExistente.innerHTML = `
          <div class="aviso-verificacion-header">
            <strong>Datos cargados de su Guantera Digital</strong>
            <button type="button" class="btn-limpiar-perfil" id="btnLimpiarPerfil">Cambiar vehículo</button>
          </div>
          <span>Verifique que su nombre, vehículo, placa y aseguradora sigan vigentes o actualícelos aquí.</span>
        `;
        formValoracion.prepend(avisoExistente);

        document.getElementById('btnLimpiarPerfil').addEventListener('click', () => {
          localStorage.removeItem(STORAGE_KEY);
          if (inputNombre) inputNombre.value = '';
          if (inputVehiculo) inputVehiculo.value = '';
          if (inputPlaca) inputPlaca.value = '';
          if (selectSeguro) selectSeguro.selectedIndex = 0;
          avisoExistente.remove();
          if (modoActual === 'guantera' && modalTitulo) {
            modalTitulo.textContent = 'Guarde los datos de su vehículo';
          }
          if (inputNombre) inputNombre.focus();
        });
      }
    } else if (avisoExistente) {
      avisoExistente.remove();
    }

    if (bannerGuantera) bannerGuantera.hidden = true;
    modal.showModal();
  };

  if (btnConfigurarGuantera) {
    btnConfigurarGuantera.addEventListener('click', () => abrirModal('guantera'));
  }

  btnsAbrirGuantera.forEach(btn => {
    btn.addEventListener('click', () => abrirModal('guantera'));
  });

  btnsAbrirValoracion.forEach(btn => {
    btn.addEventListener('click', () => abrirModal('valoracion'));
  });

  if (btnCerrar && modal) {
    btnCerrar.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  }

  if (formValoracion) {
    formValoracion.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = inputNombre ? inputNombre.value.trim() : '';
      const vehiculo = inputVehiculo ? inputVehiculo.value.trim() : '';
      const placa = inputPlaca ? inputPlaca.value.trim().toUpperCase() : '';
      const seguro = selectSeguro ? selectSeguro.value : '';
      const detalle = inputDetalle ? inputDetalle.value.trim() : '';

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          nombre,
          vehiculo,
          placa,
          seguro,
          actualizado: new Date().toISOString()
        }));
      } catch (err) {
        console.warn('No se pudo guardar en localStorage:', err);
      }

      // Si solo estaba guardando en la Guantera Digital, confirmar y cerrar sin abrir WhatsApp
      if (modoActual === 'guantera') {
        if (btnSubmitModal) {
          const textoOriginal = btnSubmitModal.textContent;
          btnSubmitModal.textContent = '✓ Datos guardados en este dispositivo';
          setTimeout(() => {
            btnSubmitModal.textContent = textoOriginal;
            modal.close();
          }, 900);
        } else {
          modal.close();
        }
        return;
      }

      // Si está en modo Valoración, abrir WhatsApp
      const mensaje = `Hola Garage Ramírez, deseo agendar la valoración de mi vehículo:%0A%0A` +
                      `*Nombre:* ${encodeURIComponent(nombre)}%0A` +
                      `*Vehículo:* ${encodeURIComponent(vehiculo)}%0A` +
                      `*Placa:* ${encodeURIComponent(placa)}%0A` +
                      `*Aseguradora:* ${encodeURIComponent(seguro)}%0A` +
                      (detalle ? `*Detalle:* ${encodeURIComponent(detalle)}%0A%0A` : `%0A`) +
                      `Adjunto las fotografías a continuación:`;

      const urlWhatsApp = `https://wa.me/50688999398?text=${mensaje}`;
      window.open(urlWhatsApp, '_blank', 'noopener');
      modal.close();
    });
  }

  // Mostrar banner discreto en la primera visita si no hay perfil guardado
  if (bannerGuantera && !obtenerPerfilGuardado() && !localStorage.getItem(DISMISSED_KEY)) {
    setTimeout(() => {
      bannerGuantera.hidden = false;
    }, 2500);
  }

  if (btnOmitirGuantera && bannerGuantera) {
    btnOmitirGuantera.addEventListener('click', () => {
      bannerGuantera.hidden = true;
      localStorage.setItem(DISMISSED_KEY, '1');
    });
  }

  // Abrir modal e inyectar datos guardados + aviso accesible de verificación
  const abrirModalConVerificacion = () => {
    if (!modal || typeof modal.showModal !== 'function') return;

    const perfil = obtenerPerfilGuardado();
    let avisoExistente = document.getElementById('avisoVerificacionModal');

    if (perfil) {
      if (inputNombre) inputNombre.value = perfil.nombre || '';
      if (inputVehiculo) inputVehiculo.value = perfil.vehiculo || '';
      if (inputPlaca) inputPlaca.value = perfil.placa || '';
      if (selectSeguro && perfil.seguro) selectSeguro.value = perfil.seguro;

      if (!avisoExistente && formValoracion) {
        avisoExistente = document.createElement('div');
        avisoExistente.id = 'avisoVerificacionModal';
        avisoExistente.className = 'aviso-verificacion-datos';
        avisoExistente.setAttribute('role', 'status');
        avisoExistente.setAttribute('aria-live', 'polite');
        avisoExistente.innerHTML = `
          <div class="aviso-verificacion-header">
            <strong>Datos cargados de su Guantera Digital</strong>
            <button type="button" class="btn-limpiar-perfil" id="btnLimpiarPerfil">Cambiar vehículo</button>
          </div>
          <span>Por favor verifique que su nombre, vehículo, placa y aseguradora sigan vigentes o actualícelos antes de continuar.</span>
        `;
        formValoracion.prepend(avisoExistente);

        document.getElementById('btnLimpiarPerfil').addEventListener('click', () => {
          localStorage.removeItem(STORAGE_KEY);
          if (inputNombre) inputNombre.value = '';
          if (inputVehiculo) inputVehiculo.value = '';
          if (inputPlaca) inputPlaca.value = '';
          if (selectSeguro) selectSeguro.selectedIndex = 0;
          avisoExistente.remove();
          if (inputNombre) inputNombre.focus();
        });
      }
    } else if (avisoExistente) {
      avisoExistente.remove();
    }

    if (bannerGuantera) bannerGuantera.hidden = true;
    modal.showModal();
  };

  if (btnConfigurarGuantera) {
    btnConfigurarGuantera.addEventListener('click', abrirModalConVerificacion);
  }

  btnsAbrir.forEach(btn => {
    btn.addEventListener('click', abrirModalConVerificacion);
  });

  if (btnCerrar && modal) {
    btnCerrar.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  }

  if (formValoracion) {
    formValoracion.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = inputNombre ? inputNombre.value.trim() : '';
      const vehiculo = inputVehiculo ? inputVehiculo.value.trim() : '';
      const placa = inputPlaca ? inputPlaca.value.trim().toUpperCase() : '';
      const seguro = selectSeguro ? selectSeguro.value : '';
      const detalle = inputDetalle ? inputDetalle.value.trim() : '';

      // Guardar o actualizar automáticamente en localStorage
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          nombre,
          vehiculo,
          placa,
          seguro,
          actualizado: new Date().toISOString()
        }));
      } catch (err) {
        console.warn('No se pudo guardar en localStorage:', err);
      }

      const mensaje = `Hola Garage Ramírez, deseo agendar la valoración de mi vehículo:%0A%0A` +
                      `*Nombre:* ${encodeURIComponent(nombre)}%0A` +
                      `*Vehículo:* ${encodeURIComponent(vehiculo)}%0A` +
                      `*Placa:* ${encodeURIComponent(placa)}%0A` +
                      `*Aseguradora:* ${encodeURIComponent(seguro)}%0A` +
                      (detalle ? `*Detalle:* ${encodeURIComponent(detalle)}%0A%0A` : `%0A`) +
                      `Adjunto las fotografías a continuación:`;

      const urlWhatsApp = `https://wa.me/50688999398?text=${mensaje}`;
      window.open(urlWhatsApp, '_blank', 'noopener');
      modal.close();
    });
  }

  // 5. Registro del Service Worker (Caché rápido sin instalación PWA)
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('No se pudo registrar el Service Worker:', err);
      });
    });
  }
});