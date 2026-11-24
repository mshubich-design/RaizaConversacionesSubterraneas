const grid = document.querySelector('.grid');
const contenedorTarjetas = document.querySelector('.tarjetas-info');
const imagenes = Array.from(document.querySelectorAll('.imagen'));
const tarjetas = Array.from(document.querySelectorAll('.tarjeta-hongo'));

let activeImagen = null;
let activeGridPosition = null;

function resetActiveCard() {
    if (!activeImagen) return;

    activeImagen.classList.remove('imagen--gigante');

    const tarjetaActiva = activeImagen.querySelector('.tarjeta-hongo');

    if (tarjetaActiva) {
        tarjetaActiva.classList.add('oculto');
        contenedorTarjetas.appendChild(tarjetaActiva);
    }

    // Limpiar inmediatamente las posiciones anteriores
    const items = Array.from(grid.children).filter(
        node => node.classList && node.classList.contains('imagen')
    );

    items.forEach(item => {
        item.style.gridColumn = '';
        item.style.gridRow = '';
    });

    activeImagen = null;
    activeGridPosition = null;
}

function getGridPosition(imagen) {
    const items = Array.from(grid.children).filter(
        node => node.classList && node.classList.contains('imagen')
    );

    const posicionesX = [...new Set(
        items.map(item => Math.round(item.getBoundingClientRect().left))
    )].sort((a, b) => a - b);

    const posicionesY = [...new Set(
        items.map(item => Math.round(item.getBoundingClientRect().top))
    )].sort((a, b) => a - b);

    const rect = imagen.getBoundingClientRect();

    const columnas = getComputedStyle(grid).gridTemplateColumns.split(' ').length;

    let columna = posicionesX.findIndex(x => Math.abs(x - rect.left) < 2) + 1;
    const fila = posicionesY.findIndex(y => Math.abs(y - rect.top) < 2) + 1;

    // Evita que la imagen ampliada se salga de las columnas
    if (columna >= columnas) {
        columna = columnas - 1;
    }

    return { fila, columna };
}

function updateGridLayout() {
    if (!grid) return;

    const items = Array.from(grid.children).filter(
        node => node.classList && node.classList.contains('imagen')
    );

    requestAnimationFrame(() => {

        // Limpiar posiciones anteriores
        items.forEach(item => {
            item.style.gridColumn = '';
            item.style.gridRow = '';
        });

        if (activeImagen && activeGridPosition) {

            // CELULAR: una columna
            if (window.innerWidth <= 480) {
                activeImagen.style.gridColumn = '1';
                activeImagen.style.gridRow = 'span 2';
            }

            // TABLET Y COMPUTADORA
            else {
                activeImagen.style.gridColumn =
                    `${activeGridPosition.columna} / span 2`;

                activeImagen.style.gridRow =
                    `${activeGridPosition.fila} / span 2`;
            }
        }
    });
}

imagenes.forEach(imagen => {

    imagen.addEventListener('click', () => {

        const idHongo = imagen.dataset.hongo;

        const tarjetaHongo = tarjetas.find(
            tarjeta => tarjeta.dataset.hongo === idHongo
        );

        // Si presionas la misma imagen, cerrar
        if (activeImagen === imagen) {
            resetActiveCard();
            updateGridLayout();
            return;
        }

        // Comprobar si hay una tarjeta abierta
        const habiaTarjetaAbierta = activeImagen !== null;

        // Cerrar la tarjeta anterior
        if (habiaTarjetaAbierta) {
            resetActiveCard();
        }

        // Esperar a que termine de reorganizarse la retícula
        setTimeout(() => {

            requestAnimationFrame(() => {

                activeGridPosition = getGridPosition(imagen);

                imagen.classList.add('imagen--gigante');

                if (tarjetaHongo) {
                    tarjetaHongo.classList.remove('oculto');
                    imagen.appendChild(tarjetaHongo);
                }

                activeImagen = imagen;

                updateGridLayout();

            });

        }, habiaTarjetaAbierta ? 250 : 0);

    });

});

function setupTheme() {
    const toggle = document.getElementById("themeToggle");
    const label = document.getElementById("themeLabel");
    const saved = localStorage.getItem("raiza-theme");
    setTheme(saved === "dark" ? "dark" : "light");
    toggle.addEventListener("click", () => {
      setTheme(root.dataset.theme === "light" ? "dark" : "light");
    });
    function setTheme(theme) {
      root.dataset.theme = theme;
      label.textContent = theme === "light" ? "BOSQUE" : "SUBSUELO";
      document.querySelector('meta[name="theme-color"]').content = theme === "light" ? "#05180d" : "#f1f2e0";
      localStorage.setItem("raiza-theme", theme);
    }
  }

updateGridLayout();

