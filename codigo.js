const NUMEROTOPOS = 5;
const TIEMPO_MEMORIZACION = 1500;

let toposRestantes = NUMEROTOPOS;
let fallos = 0;
let jugando = false;
let temporizador = null;

const casillas = [...document.querySelectorAll('.casilla')];
const elementoTopos = document.querySelector('#toposRestantes');
const elementoFallos = document.querySelector('#fallos');
const elementoMensaje = document.querySelector('#mensaje');
const ventanaFinal = document.querySelector('#final');
const sonidoAcierto = new Audio('sonidos/acierto.wav');
const sonidoFallo = new Audio('sonidos/fallo.wav');

/** Genera un entero aleatorio entre min y max, incluidos ambos. */
function generarAleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Guarda el menor número de fallos obtenido hasta ahora. */
function guardarRecord() 
    const recordActual = cargarRecord();
    if (recordActual === null || fallos < recordActual) {
        localStorage.setItem('record', String(fallos));
    }
}

/** @returns {number|null} Récord almacenado o null si aún no existe. */
function cargarRecord() {
    const valor = localStorage.getItem('record');
    return valor === null ? null : Number(valor);
}

function actualizarRecord() {
    document.querySelector('#recordCabecera').textContent = cargarRecord() ?? '—';
}

/** Oculta los topos y habilita el tablero. */
function ocultarTopos() {
    casillas.forEach(casilla => {
        casilla.style.backgroundImage = 'url("imagenes/cesped.png")';
        casilla.classList.remove('mostrando');
    });
    jugando = true;
    elementoMensaje.textContent = '🔎 ¡Ahora encuentra los topos!';
}

/** Termina la partida y presenta el resultado. */
function finJuego() {
    jugando = false;
    guardarRecord();
    actualizarRecord();
    document.querySelector('#resultado').textContent =
        fallos === 0 ? '¡Perfecto!' : fallos < 3 ? '¡Muy bien!' :
        fallos < 6 ? '¡Bien!' : fallos < 10 ? 'Puedes mejorar' : '¡Sigue practicando!';
    document.querySelector('#record').textContent = cargarRecord();
    elementoMensaje.textContent = '🎉 ¡Has encontrado todos los topos!';
    ventanaFinal.hidden = false;
    document.querySelector('#cerrar').focus();
}

/** Comprueba la casilla pulsada. @param {MouseEvent} evt */
function comprobarCasilla(evt) {
    if (!jugando) return;
    const casilla = evt.currentTarget;
    if (casilla.dataset.descubierta === 'si') return;

    if (casilla.dataset.topo === 'si') {
        toposRestantes--;
        elementoTopos.textContent = toposRestantes;
        casilla.dataset.descubierta = 'si';
        casilla.style.backgroundImage = 'url("imagenes/muerto.png")';
        casilla.classList.remove('acierto');
        void casilla.offsetWidth; // Reinicia la animación CSS.
        casilla.classList.add('acierto', 'encontrada');
        sonidoAcierto.currentTime = 0;
        sonidoAcierto.play().catch(() => {});
        if (toposRestantes === 0) finJuego();
    } else {
        fallos++;
        elementoFallos.textContent = fallos;
        casilla.style.backgroundImage = 'url("imagenes/probado.png")';
        casilla.classList.remove('fallo');
        void casilla.offsetWidth;
        casilla.classList.add('fallo');
        sonidoFallo.currentTime = 0;
        sonidoFallo.play().catch(() => {});
    }
}

/** Selecciona cinco casillas distintas y muestra sus topos temporalmente. */
function prepararJuego() {
    const generados = [];
    for (let i = 0; i < NUMEROTOPOS; i++) {
        let numero;
        do {
            numero = generarAleatorio(0, casillas.length - 1);
        } while (generados.includes(numero));
        generados.push(numero);
        casillas[numero].dataset.topo = 'si';
        casillas[numero].style.backgroundImage = 'url("imagenes/topo.png")';
        casillas[numero].classList.add('mostrando');
    }
    temporizador = setTimeout(ocultarTopos, TIEMPO_MEMORIZACION);
}

/** Reinicia el estado, cancela el temporizador anterior y prepara otra partida. */
function reiniciar() {
    clearTimeout(temporizador);
    jugando = false;
    toposRestantes = NUMEROTOPOS;
    fallos = 0;
    elementoTopos.textContent = toposRestantes;
    elementoFallos.textContent = fallos;
    elementoMensaje.textContent = '👀 ¡Memoriza las posiciones!';
    ventanaFinal.hidden = true;
    casillas.forEach(casilla => {
        casilla.dataset.topo = 'no';
        casilla.dataset.descubierta = 'no';
        casilla.style.backgroundImage = 'url("imagenes/cesped.png")';
        casilla.classList.remove('acierto', 'fallo', 'encontrada', 'mostrando');
    });
    prepararJuego();
}

/** Inicializa el juego. */
function iniciar() {
    casillas.forEach(casilla => casilla.addEventListener('clic', comprobarCasilla));
    document.querySelector('#JUGAR').addEventListener('click', reiniciar);
    document.querySelector('#cerrar').addEventListener('click', () => { ventanaFinal.hidden = true; });
    actualizarRecord();
    reiniciar();
}

inicializar();
