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

  // 4. Guantera Digital Multi-Vehículo (Botón Flotante Animado + Orden de Valoración)
  const STORAGE_KEY = 'gr_perfil_vehiculo_v1';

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

  // Ocultar el banner estático antiguo si aún existe en algún HTML
  const bannerAntiguo = document.getElementById('bannerPerfilRapido');
  if (bannerAntiguo) {
    bannerAntiguo.hidden = true;
    bannerAntiguo.style.display = 'none';
  }

  let modoActual = 'valoracion'; // 'valoracion' | 'guantera'
  let indiceVehiculoActivo = 0;  // Índice en vehiculos[] o -1 si está agregando uno nuevo

  // Lee y migra automáticamente perfiles antiguos de 1 solo vehículo al nuevo formato multi-auto
  const obtenerPerfilGuardado = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data) return null;

      if (Array.isArray(data.vehiculos)) {
        return {
          nombre: data.nombre || '',
          vehiculos: data.vehiculos,
          ultimoIndice: typeof data.ultimoIndice === 'number' ? data.ultimoIndice : 0
        };
      }

      // Migración transparente desde el formato anterior de 1 solo auto
      if (data.vehiculo || data.placa || data.nombre) {
        const migrado = {
          nombre: data.nombre || '',
          vehiculos: (data.vehiculo || data.placa) ? [{
            vehiculo: data.vehiculo || '',
            placa: data.placa || '',
            seguro: data.seguro || ''
          }] : [],
          ultimoIndice: 0
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrado));
        return migrado;
      }

      return null;
    } catch {
      return null;
    }
  };

  const guardarPerfil = (perfil) => {
    try {
      if (!perfil || (!perfil.nombre && (!perfil.vehiculos || perfil.vehiculos.length === 0))) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          ...perfil,
          actualizado: new Date().toISOString()
        }));
      }
      actualizarEstadoBotonFlotante();
    } catch (err) {
      console.warn('No se pudo guardar en localStorage:', err);
    }
  };

  // Sincroniza el texto y punto verde del botón flotante según cantidad de vehículos
  const actualizarEstadoBotonFlotante = () => {
    const btnFlotante = document.getElementById('btn-guantera-flotante');
    const textoFlotante = document.getElementById('texto-guantera-flotante');
    if (!btnFlotante || !textoFlotante) return;

    const perfil = obtenerPerfilGuardado();
    const totalAutos = perfil && Array.isArray(perfil.vehiculos) ? perfil.vehiculos.length : 0;
    const tieneDatos = totalAutos > 0 || (perfil && perfil.nombre);

    if (tieneDatos) {
      btnFlotante.classList.add('datos-guardados');
      textoFlotante.textContent = totalAutos > 1 ? `Mis Vehículos (${totalAutos})` : 'Mis Datos';
    } else {
      btnFlotante.classList.remove('datos-guardados');
      textoFlotante.textContent = 'Mi Guantera';
    }
  };

  // Crea e inyecta el botón flotante con el ícono animado en todas las páginas
  const crearBotonGuanteraFlotante = () => {
    if (!modal || document.getElementById('btn-guantera-flotante')) return;

    const btnFlotante = document.createElement('button');
    btnFlotante.type = 'button';
    btnFlotante.id = 'btn-guantera-flotante';
    btnFlotante.className = 'guantera-flotante';
    btnFlotante.setAttribute('aria-label', 'Abrir Mi Guantera Digital para guardar datos de sus vehículos y aseguradoras');

    btnFlotante.innerHTML = `
      <span class="guantera-icono-wrap" aria-hidden="true">
        <svg class="icono-carro-gr" width="30" height="22" viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line class="linea-vel" x1="1" y1="8" x2="7" y2="8" stroke="#EC1E24" stroke-width="2" stroke-linecap="round"/>
          <line class="linea-vel" x1="0" y1="12" x2="5" y2="12" stroke="#EC1E24" stroke-width="2" stroke-linecap="round"/>
          <line class="linea-vel" x1="2" y1="16" x2="6" y2="16" stroke="#EC1E24" stroke-width="2" stroke-linecap="round"/>
          <path d="M9 15.5H7.5C6.67 15.5 6 14.83 6 14V12.2C6 11.45 6.45 10.78 7.14 10.5L10.5 9.1L13.6 5.8C14.17 5.2 14.96 4.85 15.79 4.85H22.8C23.75 4.85 24.64 5.3 25.21 6.06L27.8 9.5L31.4 10.3C32.33 10.5 33 11.33 33 12.28V14C33 14.83 32.33 15.5 31.5 15.5H30" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="15.5" y1="15.5" x2="23.5" y2="15.5" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
          <circle cx="12.2" cy="16.2" r="2.6" stroke="#FFFFFF" stroke-width="1.9"/>
          <circle cx="26.8" cy="16.2" r="2.6" stroke="#FFFFFF" stroke-width="1.9"/>
        </svg>
      </span>
      <span class="guantera-etiqueta" id="texto-guantera-flotante">Mi Guantera</span>
    `;

    btnFlotante.addEventListener('click', () => abrirModal('guantera'));
    document.body.appendChild(btnFlotante);
    actualizarEstadoBotonFlotante();
  };

  const rellenarCamposVehiculo = (perfil, idx) => {
    if (inputNombre) inputNombre.value = (perfil && perfil.nombre) || '';

    const lista = (perfil && Array.isArray(perfil.vehiculos)) ? perfil.vehiculos : [];
    if (idx >= 0 && lista[idx]) {
      const auto = lista[idx];
      if (inputVehiculo) inputVehiculo.value = auto.vehiculo || '';
      if (inputPlaca) inputPlaca.value = auto.placa || '';
      if (selectSeguro && auto.seguro) selectSeguro.value = auto.seguro;
    } else {
      if (inputVehiculo) inputVehiculo.value = '';
      if (inputPlaca) inputPlaca.value = '';
      if (selectSeguro) selectSeguro.selectedIndex = 0;
    }
  };

  const renderizarBarraVehiculos = () => {
    if (!formValoracion) return;

    let avisoExistente = document.getElementById('avisoVerificacionModal');
    const perfil = obtenerPerfilGuardado();
    const lista = (perfil && Array.isArray(perfil.vehiculos)) ? perfil.vehiculos : [];

    if (!perfil || lista.length === 0) {
      if (avisoExistente) avisoExistente.remove();
      return;
    }

    if (!avisoExistente) {
      avisoExistente = document.createElement('div');
      avisoExistente.id = 'avisoVerificacionModal';
      avisoExistente.className = 'aviso-verificacion-datos';
      avisoExistente.setAttribute('role', 'status');
      avisoExistente.setAttribute('aria-live', 'polite');
      formValoracion.prepend(avisoExistente);
    }

    const pillsHTML = lista.map((auto, i) => {
      const etiqueta = [auto.vehiculo, auto.placa].filter(Boolean).join(' · ') || `Vehículo ${i + 1}`;
      const claseActiva = i === indiceVehiculoActivo ? ' activo' : '';
      return `<button type="button" class="vehiculo-pill${claseActiva}" data-vehiculo-idx="${i}">${etiqueta}</button>`;
    }).join('');

    const claseNuevoActiva = indiceVehiculoActivo === -1 ? ' activo' : '';
    const botonEliminarHTML = indiceVehiculoActivo >= 0
      ? `<button type="button" class="btn-limpiar-perfil" id="btnEliminarVehiculo">Eliminar vehículo</button>`
      : '';

    avisoExistente.innerHTML = `
      <div class="aviso-verificacion-header">
        <strong>${lista.length > 1 ? 'Sus vehículos guardados' : 'Guantera Digital activa'}</strong>
        ${botonEliminarHTML}
      </div>
      <span>Seleccione un vehículo para autocompletar o agregue otro a su guantera:</span>
      <div class="guantera-vehiculos-bar">
        ${pillsHTML}
        <button type="button" class="vehiculo-pill pill-nuevo${claseNuevoActiva}" data-vehiculo-idx="-1">+ Agregar otro vehículo</button>
      </div>
    `;

    // Eventos al cambiar entre vehículos o tocar "+ Agregar otro vehículo"
    avisoExistente.querySelectorAll('[data-vehiculo-idx]').forEach(pill => {
      pill.addEventListener('click', () => {
        const nuevoIdx = parseInt(pill.dataset.vehiculoIdx, 10);
        indiceVehiculoActivo = nuevoIdx;

        if (nuevoIdx >= 0) {
          const pActual = obtenerPerfilGuardado();
          if (pActual) {
            pActual.ultimoIndice = nuevoIdx;
            guardarPerfil(pActual);
          }
        }

        rellenarCamposVehiculo(obtenerPerfilGuardado(), nuevoIdx);
        renderizarBarraVehiculos();
        actualizarTextosModal();

        if (nuevoIdx === -1 && inputVehiculo) {
          inputVehiculo.focus();
        }
      });
    });

    // Eliminar vehículo seleccionado
    const btnEliminar = document.getElementById('btnEliminarVehiculo');
    if (btnEliminar) {
      btnEliminar.addEventListener('click', () => {
        const pActual = obtenerPerfilGuardado();
        if (!pActual || !Array.isArray(pActual.vehiculos)) return;

        pActual.vehiculos.splice(indiceVehiculoActivo, 1);
        pActual.ultimoIndice = 0;
        guardarPerfil(pActual);

        indiceVehiculoActivo = pActual.vehiculos.length > 0 ? 0 : -1;
        rellenarCamposVehiculo(obtenerPerfilGuardado(), indiceVehiculoActivo);
        renderizarBarraVehiculos();
        actualizarTextosModal();
      });
    }
  };

  const actualizarTextosModal = () => {
    const perfil = obtenerPerfilGuardado();
    const tieneAutos = perfil && Array.isArray(perfil.vehiculos) && perfil.vehiculos.length > 0;

    if (modoActual === 'guantera') {
      if (modalSubtitulo) modalSubtitulo.textContent = 'GUANTERA DIGITAL';
      if (modalTitulo) {
        if (indiceVehiculoActivo === -1 && tieneAutos) {
          modalTitulo.textContent = 'Agregar otro vehículo';
        } else {
          modalTitulo.textContent = tieneAutos ? 'Datos de sus vehículos guardados' : 'Guarde los datos de su vehículo';
        }
      }
      if (grupoDetalleDano) grupoDetalleDano.hidden = true;
      if (notaModal) notaModal.textContent = 'Guarde su placa y aseguradora para agilizar la valoración del vehículo en caso de choque.';
      if (btnSubmitModal) {
        if (indiceVehiculoActivo === -1 && tieneAutos) {
          btnSubmitModal.textContent = 'Guardar nuevo vehículo';
        } else {
          btnSubmitModal.textContent = tieneAutos ? 'Actualizar datos guardados' : 'Guardar datos en este dispositivo';
        }
      }
    } else {
      if (modalSubtitulo) modalSubtitulo.textContent = 'ORDEN DE VALORACIÓN';
      if (modalTitulo) modalTitulo.textContent = 'Agende la valoración de su vehículo';
      if (grupoDetalleDano) grupoDetalleDano.hidden = false;
      if (notaModal) notaModal.textContent = 'Al presionar el botón, sus datos quedarán guardados en este dispositivo y se abrirá WhatsApp para adjuntar fotografías.';
      if (btnSubmitModal) btnSubmitModal.textContent = 'Continuar a WhatsApp para enviar fotos';
    }
  };

  const abrirModal = (modo = 'valoracion') => {
    if (!modal || typeof modal.showModal !== 'function') return;
    modoActual = modo;

    const perfil = obtenerPerfilGuardado();
    const lista = (perfil && Array.isArray(perfil.vehiculos)) ? perfil.vehiculos : [];

    if (lista.length > 0) {
      const idxGuardado = (typeof perfil.ultimoIndice === 'number' && lista[perfil.ultimoIndice])
        ? perfil.ultimoIndice
        : 0;
      indiceVehiculoActivo = idxGuardado;
    } else {
      indiceVehiculoActivo = -1;
    }

    rellenarCamposVehiculo(perfil, indiceVehiculoActivo);
    renderizarBarraVehiculos();
    actualizarTextosModal();

    modal.showModal();
  };

  crearBotonGuanteraFlotante();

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

      // Guardar o actualizar el vehículo en la lista multi-auto
      const perfilActual = obtenerPerfilGuardado() || { nombre: '', vehiculos: [], ultimoIndice: 0 };
      perfilActual.nombre = nombre;

      if (vehiculo || placa) {
        const nuevoRegistro = { vehiculo, placa, seguro };
        // Evitar duplicados si coincide la misma placa
        const idxPorPlaca = placa
          ? perfilActual.vehiculos.findIndex(v => v.placa && v.placa.toUpperCase() === placa)
          : -1;

        if (indiceVehiculoActivo >= 0 && perfilActual.vehiculos[indiceVehiculoActivo]) {
          perfilActual.vehiculos[indiceVehiculoActivo] = nuevoRegistro;
          perfilActual.ultimoIndice = indiceVehiculoActivo;
        } else if (idxPorPlaca >= 0) {
          perfilActual.vehiculos[idxPorPlaca] = nuevoRegistro;
          perfilActual.ultimoIndice = idxPorPlaca;
        } else {
          perfilActual.vehiculos.push(nuevoRegistro);
          perfilActual.ultimoIndice = perfilActual.vehiculos.length - 1;
        }
      }

      guardarPerfil(perfilActual);

      // Si solo estaba guardando en la Guantera Digital, confirmar y cerrar sin abrir WhatsApp
      if (modoActual === 'guantera') {
        if (btnSubmitModal) {
          btnSubmitModal.textContent = '✓ Vehículo guardado en su Guantera';
          setTimeout(() => {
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

  // 5. Registro del Service Worker (Caché rápido sin instalación PWA)
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('No se pudo registrar el Service Worker:', err);
      });
    });
  }
});