(function () {
  "use strict";

  const DELAY_BOTON_MS = 220;

  /* ==========================================================================
     1. MENÚ MÓVIL ACCESIBLE
     ========================================================================== */
  const btnMenuMovil = document.getElementById("btnMenuMovil");
  const navMovil = document.getElementById("navMovil");

  if (btnMenuMovil && navMovil) {
    btnMenuMovil.addEventListener("click", () => {
      const abierto = navMovil.classList.toggle("abierto");
      btnMenuMovil.setAttribute("aria-expanded", String(abierto));
    });

    navMovil.querySelectorAll("a").forEach((enlace) => {
      enlace.addEventListener("click", () => {
        navMovil.classList.remove("abierto");
        btnMenuMovil.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ==========================================================================
     2. PESTAÑAS INTERACTIVAS (SERVICIOS Y 40 PREGUNTAS FRECUENTES)
     ========================================================================== */
  const tabBotones = document.querySelectorAll(".tab-btn[data-tab]");

  if (tabBotones.length > 0) {
    tabBotones.forEach((boton) => {
      boton.addEventListener("click", () => {
        const contenedorTabs = boton.closest("section") || document;
        const objetivo = boton.dataset.tab;

        contenedorTabs.querySelectorAll(".tab-btn[data-tab]").forEach((btn) => {
          btn.classList.remove("activo");
          btn.setAttribute("aria-selected", "false");
        });

        contenedorTabs.querySelectorAll(".tab-panel").forEach((panel) => {
          panel.classList.remove("activo");
          panel.hidden = true;
        });

        boton.classList.add("activo");
        boton.setAttribute("aria-selected", "true");

        const panelActivo = contenedorTabs.querySelector(`#panel-${objetivo}`);
        if (panelActivo) {
          panelActivo.classList.add("activo");
          panelActivo.hidden = false;
        }
      });
    });
  }

  /* ==========================================================================
     3. COMPARADOR INTERACTIVO ANTES / DESPUÉS
     ========================================================================== */
  const rangoSlider = document.getElementById("rangoSlider");
  const antesWrapper = document.getElementById("antesWrapper");
  const lineaDivisoria = document.getElementById("lineaDivisoria");
  const imgAntes = document.getElementById("imgAntes");
  const imgDespues = document.getElementById("imgDespues");
  const pieFotoCaso = document.getElementById("pieFotoCaso");
  const casosBotones = document.querySelectorAll(".caso-btn[data-caso]");

  const casosReales = [
    {
      antes: "assets/img/antes-despues01.webp",
      despues: "assets/img/antes-despues02.webp",
      descripcion: "Toyota · Reparación estructural de costado, colorimetría exacta y acabado en cámara de pintura."
    },
    {
      antes: "assets/img/caso-bmw-antes.webp",
      despues: "assets/img/caso-bmw-despues.webp",
      descripcion: "BMW · Enderezado en banco de medición, calibración de sensores ADAS y acabado de fábrica."
    },
    {
      antes: "assets/img/caso-volvo-antes.webp",
      despues: "assets/img/caso-volvo-despues.webp",
      descripcion: "Volvo · Restauración posterior integral, alineación milimétrica y pintura en cámara de pintura."
    }
  ];

  const actualizarPosicionSlider = (valor) => {
    const porcentaje = Math.max(0, Math.min(100, Number(valor)));
    if (antesWrapper) {
      antesWrapper.style.width = `${porcentaje}%`;
    }
    if (lineaDivisoria) {
      lineaDivisoria.style.left = `${porcentaje}%`;
    }
  };

  if (rangoSlider && antesWrapper && lineaDivisoria) {
    actualizarPosicionSlider(rangoSlider.value || 50);

    rangoSlider.addEventListener("input", (e) => {
      actualizarPosicionSlider(e.target.value);
    });
  }

  if (casosBotones.length > 0 && imgAntes && imgDespues) {
    casosBotones.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.caso, 10);
        const caso = casosReales[idx];
        if (!caso) return;

        casosBotones.forEach((b) => b.classList.remove("activo"));
        btn.classList.add("activo");

        imgAntes.src = caso.antes;
        imgDespues.src = caso.despues;
        if (pieFotoCaso) {
          pieFotoCaso.textContent = caso.descripcion;
        }

        if (rangoSlider) {
          rangoSlider.value = 50;
          actualizarPosicionSlider(50);
        }
      });
    });
  }

  /* ==========================================================================
     4. ACTIVACIÓN PROGRESIVA DE CÁPSULAS Y 40 PREGUNTAS AL HACER SCROLL
     ========================================================================== */
  const elementosScroll = document.querySelectorAll(".capsula-oscura, .capsula-clara, .faq-item");
  const esPantallaTactil = window.matchMedia("(hover: none), (max-width: 768px)");

  if (elementosScroll.length > 0 && "IntersectionObserver" in window) {
    const observadorScroll = new IntersectionObserver(
      (entries) => {
        if (!esPantallaTactil.matches) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("activa-scroll");
          } else {
            entry.target.classList.remove("activa-scroll");
          }
        });
      },
      {
        root: null,
        rootMargin: "-35% 0px -35% 0px",
        threshold: 0.05
      }
    );

    elementosScroll.forEach((el) => observadorScroll.observe(el));
  }

  /* ==========================================================================
     5. GUANTERA DIGITAL MULTI-VEHÍCULO Y MODAL DE VALORACIÓN
     ========================================================================== */
  const STORAGE_KEY = "gr_perfil_vehiculo_v1";
  const modal = document.getElementById("modalValoracion");
  const btnCerrarModal = document.getElementById("btnCerrarModal");
  const formValoracion = document.getElementById("formValoracion");
  const modalSubtitulo = modal ? modal.querySelector(".modal-cabecera .subtitulo-rojo") : null;
  const modalTitulo = modal ? modal.querySelector(".modal-cabecera h3") : null;
  const grupoDetalleDano = document.getElementById("grupoDetalleDano");
  const notaModal = document.getElementById("notaModalValoracion");
  const btnSubmitModal = document.getElementById("btnSubmitModal");

  const inputNombre = document.getElementById("clienteNombre");
  const inputVehiculo = document.getElementById("vehiculoDatos");
  const inputPlaca = document.getElementById("vehiculoPlaca");
  const selectSeguro = document.getElementById("tipoSeguro");
  const inputDetalle = document.getElementById("detalleDano");

  // Limpiar banner antiguo si aún existe en algún HTML
  const bannerAntiguo = document.getElementById("bannerPerfilRapido");
  if (bannerAntiguo) {
    bannerAntiguo.hidden = true;
    bannerAntiguo.remove();
  }

  let modoActual = "valoracion";
  let indiceVehiculoActivo = 0;

  const obtenerPerfilGuardado = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data) return null;

      if (Array.isArray(data.vehiculos)) {
        return {
          nombre: data.nombre || "",
          vehiculos: data.vehiculos,
          ultimoIndice: typeof data.ultimoIndice === "number" ? data.ultimoIndice : 0
        };
      }

      if (data.vehiculo || data.placa || data.nombre) {
        return {
          nombre: data.nombre || "",
          vehiculos: (data.vehiculo || data.placa)
            ? [{
                vehiculo: data.vehiculo || "",
                placa: data.placa || "",
                seguro: data.seguro || ""
              }]
            : [],
          ultimoIndice: 0
        };
      }
      return null;
    } catch {
      return null;
    }
  };

  const actualizarEstadoBotonFlotante = () => {
    const btnFlotante = document.getElementById("btn-guantera-flotante");
    const textoFlotante = document.getElementById("texto-guantera-flotante");
    if (!btnFlotante || !textoFlotante) return;

    const perfil = obtenerPerfilGuardado();
    const totalAutos = perfil && Array.isArray(perfil.vehiculos) ? perfil.vehiculos.length : 0;
    const tieneDatos = totalAutos > 0 || (perfil && perfil.nombre);

    if (tieneDatos) {
      btnFlotante.classList.add("datos-guardados");
      textoFlotante.textContent = totalAutos > 1 ? `Mis Vehículos (${totalAutos})` : "Mis Datos";
    } else {
      btnFlotante.classList.remove("datos-guardados");
      textoFlotante.textContent = "Mi Guantera";
    }
  };

  const actualizarLeyendaCtaPrincipal = () => {
    const perfil = obtenerPerfilGuardado();
    const tieneVehiculo = perfil && Array.isArray(perfil.vehiculos) && perfil.vehiculos.length > 0;

    document.querySelectorAll("[data-cta-principal]").forEach((boton) => {
      let grupo = boton.parentElement;
      if (!grupo || !grupo.classList.contains("cta-con-leyenda")) {
        grupo = document.createElement("div");
        grupo.className = "cta-con-leyenda";
        boton.parentNode.insertBefore(grupo, boton);
        grupo.appendChild(boton);
      }

      let leyenda = grupo.querySelector(".leyenda-config-vehiculo");

      if (tieneVehiculo) {
        if (leyenda) leyenda.remove();
      } else if (!leyenda) {
        leyenda = document.createElement("span");
        leyenda.className = "leyenda-config-vehiculo";
        leyenda.textContent = "Haga clic para configurar su vehículo";
        grupo.appendChild(leyenda);
      }
    });
  };

  const guardarPerfil = (perfil) => {
    try {
      if (!perfil || (!perfil.nombre && (!perfil.vehiculos || perfil.vehiculos.length === 0))) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            ...perfil,
            actualizado: new Date().toISOString()
          })
        );
      }
      actualizarEstadoBotonFlotante();
      actualizarLeyendaCtaPrincipal();
    } catch (err) {
      console.warn("No se pudo guardar en localStorage:", err);
    }
  };

  const rellenarCamposVehiculo = (perfil, idx) => {
    if (inputNombre) inputNombre.value = (perfil && perfil.nombre) || "";
    const lista = perfil && Array.isArray(perfil.vehiculos) ? perfil.vehiculos : [];

    if (idx >= 0 && lista[idx]) {
      const auto = lista[idx];
      if (inputVehiculo) inputVehiculo.value = auto.vehiculo || "";
      if (inputPlaca) inputPlaca.value = auto.placa || "";
      if (selectSeguro && auto.seguro) selectSeguro.value = auto.seguro;
    } else {
      if (inputVehiculo) inputVehiculo.value = "";
      if (inputPlaca) inputPlaca.value = "";
      if (selectSeguro) selectSeguro.selectedIndex = 0;
    }
  };

  const actualizarTextosModal = () => {
    const perfil = obtenerPerfilGuardado();
    const tieneAutos = perfil && Array.isArray(perfil.vehiculos) && perfil.vehiculos.length > 0;

    if (modoActual === "guantera") {
      if (modalSubtitulo) modalSubtitulo.textContent = "GUANTERA DIGITAL";
      if (modalTitulo) {
        if (indiceVehiculoActivo === -1 && tieneAutos) {
          modalTitulo.textContent = "Agregar otro vehículo";
        } else {
          modalTitulo.textContent = tieneAutos
            ? "Datos de sus vehículos guardados"
            : "Guarde los datos de su vehículo";
        }
      }
      if (grupoDetalleDano) grupoDetalleDano.hidden = true;
      if (notaModal) {
        notaModal.textContent =
          "Guarde su placa y aseguradora para agilizar la valoración del vehículo en caso de choque.";
      }
      if (btnSubmitModal) {
        if (indiceVehiculoActivo === -1 && tieneAutos) {
          btnSubmitModal.textContent = "Guardar nuevo vehículo";
        } else {
          btnSubmitModal.textContent = tieneAutos
            ? "Actualizar datos guardados"
            : "Guardar datos en este dispositivo";
        }
      }
    } else {
      if (modalSubtitulo) modalSubtitulo.textContent = "ORDEN DE VALORACIÓN";
      if (modalTitulo) modalTitulo.textContent = "Agende la valoración de su vehículo";
      if (grupoDetalleDano) grupoDetalleDano.hidden = false;
      if (notaModal) {
        notaModal.textContent =
          "Al presionar el botón, sus datos quedarán guardados en este dispositivo y se abrirá WhatsApp para adjuntar fotografías.";
      }
      if (btnSubmitModal) btnSubmitModal.textContent = "Continuar a WhatsApp para enviar fotos";
    }
  };

  const renderizarBarraVehiculos = () => {
    if (!formValoracion) return;
    let avisoExistente = document.getElementById("avisoVerificacionModal");
    const perfil = obtenerPerfilGuardado();
    const lista = perfil && Array.isArray(perfil.vehiculos) ? perfil.vehiculos : [];

    if (!perfil || lista.length === 0) {
      if (avisoExistente) avisoExistente.remove();
      return;
    }

    if (!avisoExistente) {
      avisoExistente = document.createElement("div");
      avisoExistente.id = "avisoVerificacionModal";
      avisoExistente.className = "aviso-verificacion-datos";
      avisoExistente.setAttribute("role", "status");
      avisoExistente.setAttribute("aria-live", "polite");
      formValoracion.prepend(avisoExistente);
    }

    const pillsHTML = lista
      .map((auto, i) => {
        const etiqueta = [auto.vehiculo, auto.placa].filter(Boolean).join(" · ") || `Vehículo ${i + 1}`;
        const claseActiva = i === indiceVehiculoActivo ? " activo" : "";
        return `<button type="button" class="vehiculo-pill${claseActiva}" data-vehiculo-idx="${i}">${etiqueta}</button>`;
      })
      .join("");

    const claseNuevoActiva = indiceVehiculoActivo === -1 ? " activo" : "";
    const botonEliminarHTML =
      indiceVehiculoActivo >= 0
        ? `<button type="button" class="btn-limpiar-perfil" id="btnEliminarVehiculo">Eliminar vehículo</button>`
        : "";

    avisoExistente.innerHTML = `
      <div class="aviso-verificacion-header">
        <strong>${lista.length > 1 ? "Sus vehículos guardados" : "Guantera Digital activa"}</strong>
        ${botonEliminarHTML}
      </div>
      <span>Seleccione un vehículo para autocompletar o agregue otro a su guantera:</span>
      <div class="guantera-vehiculos-bar">
        ${pillsHTML}
        <button type="button" class="vehiculo-pill pill-nuevo${claseNuevoActiva}" data-vehiculo-idx="-1">+ Agregar otro vehículo</button>
      </div>
    `;

    avisoExistente.querySelectorAll("[data-vehiculo-idx]").forEach((pill) => {
      pill.addEventListener("click", () => {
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
        if (nuevoIdx === -1 && inputVehiculo) inputVehiculo.focus();
      });
    });

    const btnEliminar = document.getElementById("btnEliminarVehiculo");
    if (btnEliminar) {
      btnEliminar.addEventListener("click", () => {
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

  const abrirModal = (modo = "valoracion") => {
    if (!modal || typeof modal.showModal !== "function") return;
    modoActual = modo;
    const perfil = obtenerPerfilGuardado();
    const lista = perfil && Array.isArray(perfil.vehiculos) ? perfil.vehiculos : [];
    indiceVehiculoActivo =
      lista.length > 0
        ? typeof perfil.ultimoIndice === "number" && lista[perfil.ultimoIndice]
          ? perfil.ultimoIndice
          : 0
        : -1;

    rellenarCamposVehiculo(perfil, indiceVehiculoActivo);
    renderizarBarraVehiculos();
    actualizarTextosModal();
    modal.showModal();
  };

  const crearBotonGuanteraFlotante = () => {
    if (!modal || document.getElementById("btn-guantera-flotante")) return;
    const btnFlotante = document.createElement("button");
    btnFlotante.type = "button";
    btnFlotante.id = "btn-guantera-flotante";
    btnFlotante.className = "guantera-flotante";
    btnFlotante.setAttribute(
      "aria-label",
      "Abrir Mi Guantera Digital para guardar datos de sus vehículos y aseguradoras"
    );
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

    // Con retardo visual antes de abrir la Guantera
    btnFlotante.addEventListener("click", () => {
      if (btnFlotante.dataset.animando === "1") return;
      btnFlotante.dataset.animando = "1";
      btnFlotante.classList.add("btn-pulsado");

      setTimeout(() => {
        btnFlotante.classList.remove("btn-pulsado");
        delete btnFlotante.dataset.animando;
        abrirModal("guantera");
      }, DELAY_BOTON_MS);
    });

    document.body.appendChild(btnFlotante);
    actualizarEstadoBotonFlotante();
    actualizarLeyendaCtaPrincipal();
  };

  crearBotonGuanteraFlotante();

  /* ==========================================================================
     6. FEEDBACK VISUAL CON RETARDO EN BOTONES (.btn) Y MODAL
     ========================================================================== */
  // A. Botones que abren el modal de valoración
  document.querySelectorAll("[data-abrir-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.animando === "1") return;
      btn.dataset.animando = "1";
      btn.classList.add("btn-pulsado");

      setTimeout(() => {
        btn.classList.remove("btn-pulsado");
        delete btn.dataset.animando;
        abrirModal("valoracion");
      }, DELAY_BOTON_MS);
    });
  });

  // B. Enlaces con clase .btn (internos, WhatsApp, Waze, Google Maps)
  document.querySelectorAll("a.btn").forEach((enlaceBtn) => {
    enlaceBtn.addEventListener("click", (e) => {
      const href = enlaceBtn.getAttribute("href");
      const target = enlaceBtn.getAttribute("target");

      // Dejar pasar tel:, mailto: o clics con teclas modificadoras (Ctrl/Cmd)
      if (
        !href ||
        href.startsWith("tel:") ||
        href.startsWith("mailto:") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      ) {
        return;
      }

      e.preventDefault();
      if (enlaceBtn.dataset.animando === "1") return;
      enlaceBtn.dataset.animando = "1";
      enlaceBtn.classList.add("btn-pulsado");

      setTimeout(() => {
        enlaceBtn.classList.remove("btn-pulsado");
        delete enlaceBtn.dataset.animando;

        if (target === "_blank") {
          const nuevaPestana = window.open(enlaceBtn.href, "_blank", "noopener,noreferrer");
          if (!nuevaPestana) {
            window.location.href = enlaceBtn.href;
          }
        } else {
          window.location.href = enlaceBtn.href;
        }
      }, DELAY_BOTON_MS);
    });
  });

  // Limpiar estados visuales si el usuario regresa con el botón Atrás del navegador
  window.addEventListener("pageshow", () => {
    document.querySelectorAll(".btn-pulsado").forEach((el) => {
      el.classList.remove("btn-pulsado");
      delete el.dataset.animando;
    });
  });

  btnCerrarModal?.addEventListener("click", () => modal?.close());
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });

  formValoracion?.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = inputNombre ? inputNombre.value.trim() : "";
    const vehiculo = inputVehiculo ? inputVehiculo.value.trim() : "";
    const placa = inputPlaca ? inputPlaca.value.trim().toUpperCase() : "";
    const seguro = selectSeguro ? selectSeguro.value : "";
    const detalle = inputDetalle ? inputDetalle.value.trim() : "";

    const perfilActual = obtenerPerfilGuardado() || { nombre: "", vehiculos: [], ultimoIndice: 0 };
    perfilActual.nombre = nombre;

    if (vehiculo || placa) {
      const nuevoRegistro = { vehiculo, placa, seguro };
      const idxPorPlaca = placa
        ? perfilActual.vehiculos.findIndex((v) => v.placa && v.placa.toUpperCase() === placa)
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

    if (modoActual === "guantera") {
      if (btnSubmitModal) {
        btnSubmitModal.textContent = "✓ Vehículo guardado en su Guantera";
        setTimeout(() => modal?.close(), 900);
      } else {
        modal?.close();
      }
      return;
    }

    const mensaje =
      `Hola Garage Ramírez, deseo agendar la valoración de mi vehículo:%0A%0A` +
      `*Nombre:* ${encodeURIComponent(nombre)}%0A` +
      `*Vehículo:* ${encodeURIComponent(vehiculo)}%0A` +
      `*Placa:* ${encodeURIComponent(placa)}%0A` +
      `*Aseguradora:* ${encodeURIComponent(seguro)}%0A` +
      (detalle ? `*Detalle:* ${encodeURIComponent(detalle)}%0A%0A` : `%0A`) +
      `Adjunto las fotografías a continuación:`;

    window.open(`https://wa.me/50688999398?text=${mensaje}`, "_blank", "noopener");
    modal?.close();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      actualizarEstadoBotonFlotante();
      actualizarLeyendaCtaPrincipal();
    }
  });
})();