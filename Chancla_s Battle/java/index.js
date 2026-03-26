// ================== CANVAS ==================  ctx.fillText(nombreJ1, 20 * escala, 60 * escala);


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const BASE_WIDTH = 1000;
const BASE_HEIGHT = 600;
canvas.width = window.innerWidth * 0.8;
canvas.height = window.innerHeight * 0.7;
let escala = Math.min(canvas.width / BASE_WIDTH, canvas.height / BASE_HEIGHT);

ctx.font = `${70 * escala}px Orbitron`;


// ================== ESTADO ==================
let estadoJuego = "menu";
let personajeJ1 = null;
let personajeJ2 = null;
let modoJuego = "local";
let dificultadBot = "facil";
let tiempoIntro = 0;


// ================== BOTONES ==================
let botonJugar = { x: 300, y: 230, width: 200, height: 50 };
let botonReiniciar = { x: 300, y: 260, width: 200, height: 50 };
let mouseX = 0;
let mouseY = 0;

// ================== VARIABLES ==================

const fondoMenu = new Image();
fondoMenu.src = "./Imagenes/MENU.jpg"

let botones = [];

const personajes = [

{
    nombre: "Abuelo",
    color: "red",
    vida: 120,
    velocidad: 3,
    daño: 12,
    cargaMax: 70,
    stun: 35,
    habilidad: "critico"
},

{
    nombre: "Madre",
    color: "yellow",
    vida: 100,
    velocidad: 4,
    daño: 10,
    cargaMax: 45,
    stun: 25,
    habilidad: "rapida"
},

{
    nombre: "Hermano",
    color: "blue",
    vida: 90,
    velocidad: 5,
    daño: 9,
    cargaMax: 35,
    stun: 20,
    habilidad: "doble"
},

{
    nombre: "Abuela",
    color: "green",
    vida: 110,
    velocidad: 3,
    daño: 11,
    cargaMax: 60,
    stun: 40,
    habilidad: "stunExtra"
}

];

let turnoSeleccion = 1;

let gravedad = 0.8;
let fuerzaSalto = -15;
let suelo = canvas.height - 120;
let velocidad = 5;
let teclas = {};

let ultimaDecisionBot = 0;
let tiempoReaccionBot = 400; // milisegundos
let accionBot = "idle";

let tiempoAtaque = 300;
let ultimoAtaqueJ1 = 0;
let ultimoAtaqueJ2 = 0;

let tiempoChancla = 500;
let ultimoLanzamientoJ1 = 0;
let ultimoLanzamientoJ2 = 0;
let cooldownAtaque = 400; // milisegundos


let particulas = [];
let velocidadChancla = 8;
let ganador = "";

let tiempoPresionadoJ1 = 0;
let tiempoPresionadoJ2 = 0;

let cargandoJ1 = false;
let cargandoJ2 = false;

let cargaJ1 = 0;
let cargaJ2 = 0;

let knockbackBase = 4;
let knockbackFuerte = 8;

let tiempoCarga = 600; // milisegundos para que sea ataque fuerte

// ================== JUGADORES ==================
let jugador1 = {
    x: canvas.width * 0.3,
    y: suelo - (80 * escala),
    width: 80 * escala,
    height: 80 * escala,
    color: "black", vida: 100, velY: 0, enSuelo: true,
    stunHasta: 0,
    direccion: 1 // empieza mirando a la derecha
};

let jugador2 = {
    x: canvas.width * 0.7,
    y: suelo - (80 * escala),
    width: 80 * escala,
    height: 80 * escala,
    color: "red", vida: 100, velY: 0, enSuelo: true,
    stunHasta: 0,
    direccion: -1 // empieza mirando a la izquierda
};

// ================== TECLADO ==================
document.addEventListener("keydown", e => {

    if (estadoJuego === "menu") {
    if (e.key === "1") {
        estadoJuego = "1v1";
    }
    if (e.key === "2") {
        estadoJuego = "1vbot";
    }
}

    if (
    e.key === "f" &&
    !cargandoJ1 &&
    Date.now() - ultimoLanzamientoJ1 > cooldownAtaque &&
    Date.now() > jugador1.stunHasta
) {
        tiempoPresionadoJ1 = Date.now();
        cargandoJ1 = true;
    }
if (
    modoJuego !== "bot" &&
    e.key === "l" &&
    !cargandoJ2 &&
    Date.now() - ultimoLanzamientoJ2 > cooldownAtaque &&
    Date.now() > jugador2.stunHasta
) {
        tiempoPresionadoJ2 = Date.now();
        cargandoJ2 = true;
    }

    teclas[e.key] = true;
});

document.addEventListener("keyup", e => {

    // JUGADOR 1 (tecla F)
    if (e.key === "f" && cargandoJ1) {
        let duracion = Date.now() - tiempoPresionadoJ1;
        let daño = jugador1.daño;
        if (duracion >= tiempoCarga) daño *= 2;

        if (Date.now() - ultimoLanzamientoJ1 > cooldownAtaque) {
        lanzarChancla(jugador1, jugador1.direccion, daño);
        ultimoLanzamientoJ1 = Date.now();
}

        cargandoJ1 = false;
    }

    // JUGADOR 2 (tecla L)
    if (modoJuego !== "bot" && e.key === "l" && cargandoJ2) {
        let duracion = Date.now() - tiempoPresionadoJ2;
        let daño = jugador2.daño;
        if (duracion >= tiempoCarga) daño *= 2;

        if (Date.now() - ultimoLanzamientoJ2 > cooldownAtaque) {
       lanzarChancla(jugador2, jugador2.direccion, daño);
        ultimoLanzamientoJ2 = Date.now();
}

        cargandoJ2 = false;
    }

    teclas[e.key] = false;
});

    canvas.addEventListener("mousemove", e => {

    const rect = canvas.getBoundingClientRect();

    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;

});

// ================== CLICK ==================

canvas.addEventListener("click", function (e) {

    let rect = canvas.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    let mouseY = e.clientY - rect.top;

    botones.forEach(boton => {

        if (
            mouseX > boton.x &&
            mouseX < boton.x + boton.width &&
            mouseY > boton.y &&
            mouseY < boton.y + boton.height
        ) {

            manejarClick(boton.texto);
        }
    });
});

canvas.addEventListener("click", e => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
})

// ================== FUNCIONES ==================

function manejarClick(texto) {

    if (estadoJuego === "menu") {
    if (texto === "1 VS 1 LOCAL") {
        modoJuego = "local";
        turnoSeleccion = 1;
        estadoJuego = "seleccion";
    }

    if (texto === "1 VS BOT") {
        estadoJuego = "dificultad";
    }
    }
else if (estadoJuego === "seleccion") {

    let personajeElegido = personajes.find(p => p.nombre === texto);

    if (!personajeElegido) return;

    if (turnoSeleccion === 1) {

        personajeJ1 = personajeElegido;

       if (modoJuego === "bot") {

    let opciones = personajes.filter(p => p !== personajeJ1);
    personajeJ2 = opciones[Math.floor(Math.random() * opciones.length)];

    reiniciarJuego();

    aplicarPersonaje(jugador1, personajeJ1);
    aplicarPersonaje(jugador2, personajeJ2);

    tiempoIntro = Date.now();
    estadoJuego = "intro";

        } else {

            turnoSeleccion = 2;

        }

    } else {

        personajeJ2 = personajeElegido;

    reiniciarJuego();

    aplicarPersonaje(jugador1, personajeJ1);
    aplicarPersonaje(jugador2, personajeJ2);

    tiempoIntro = Date.now();
    estadoJuego = "intro";

    }

}

    else if (estadoJuego === "dificultad") {

    if (texto === "FACIL") {
        modoJuego = "bot";
        dificultadBot = "facil";
        turnoSeleccion = 1;
        estadoJuego = "seleccion";
    }

    if (texto === "MEDIO") {
        modoJuego = "bot";
        dificultadBot = "normal";
        turnoSeleccion = 1;
        estadoJuego = "seleccion";
    }

    if (texto === "DIFICIL") {
        modoJuego = "bot";
        dificultadBot = "dificil";
        turnoSeleccion = 1;
        estadoJuego = "seleccion";
    }

    if (texto === "VOLVER") {
        estadoJuego = "menu";
    }
}
    else if (estadoJuego === "gameover") {

    if (texto === "REINICIAR") {
        reiniciarJuego();
        estadoJuego = "menu";
    }

}
}

function aplicarPersonaje(jugador, personaje){

    jugador.personaje = personaje;

    jugador.color = personaje.color;
    jugador.vida = personaje.vida;
    jugador.velocidad = personaje.velocidad;
    jugador.daño = personaje.daño;
    jugador.cargaMax = personaje.cargaMax;
    jugador.stunAtaque = personaje.stun;

}



function dibujarSeleccion() {

    ctx.fillStyle = "black";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    botones = [];

    ctx.fillStyle = "white";
    ctx.font = `${50 * escala}px Orbitron`;
    ctx.textAlign = "center";

    ctx.fillText("Selecciona tu personaje", canvas.width/2, 80);

        if (turnoSeleccion === 1) {
            ctx.fillText("Jugador 1", canvas.width/2, 120);
        } else {
            ctx.fillText("Jugador 2", canvas.width/2, 120);
        }

    let espacio = canvas.width / (personajes.length + 1);
    let tamañoBase = 130 * escala;

    for (let i = 0; i < personajes.length; i++) {

        let p = personajes[i];   
        let x = espacio * (i + 1) - tamañoBase / 2;
        let y = canvas.height * 0.4;
        let tamaño = tamañoBase;

    // detectar si el mouse está encima

    let hover = false;

    if (
    mouseX > x &&
    mouseX < x + tamaño &&
    mouseY > y &&
    mouseY < y + tamaño
) {
    tamaño = 100;
    hover = true;
}

    // centrar el cuadrado cuando crece elegido
    let offset = (tamaño - 80) / 2;

    ctx.fillStyle = p.color;
    ctx.fillRect(x - offset, y - offset, tamaño, tamaño);

    botones.push({
        texto: p.nombre,
        x: x - offset,
        y: y - offset,
        width: tamaño,
        height: tamaño
    });

   // ===== NOMBRE =====
ctx.fillStyle = "white";
ctx.font = `${22 * escala}px Orbitron`;
ctx.textAlign = "center";
let centroX = x - offset + tamaño / 2;

ctx.fillText(p.nombre, centroX, y + tamaño + 25 * escala);

// ===== STATS =====
if (hover) {

    ctx.font = `${20 * escala}px Orbitron`;

    let centroX = x - offset + tamaño / 2;
    let startY = y + tamaño + 50;

ctx.fillText("Vida: " + p.vida, centroX, startY);
ctx.fillText("Velocidad: " + p.velocidad, centroX, startY + 25);
ctx.fillText("Daño: " + p.daño, centroX, startY + 50);
ctx.fillText("Stun: " + p.stun, centroX, startY + 75);
}
    }
}

function dibujarJugador(j) {
    ctx.fillStyle = j.color;
    ctx.fillRect(j.x, j.y, j.width, j.height);
}

function lanzarChancla(jugador, dir, daño) {

    let dañoFinal = daño;
    let stunFinal = jugador.stunAtaque;

    // HABILIDAD CRITICO (ABUELO)
    if (jugador.personaje && jugador.personaje.habilidad === "critico") {

        if (Math.random() < 0.4) {
            dañoFinal *= 2;
        }

    }

    // HABILIDAD STUN EXTRA (ABUELA)
    if (jugador.personaje && jugador.personaje.habilidad === "stunExtra") {
        stunFinal += 20;
    }

    // CHANCLA NORMAL
    chanclas.push({
        x: jugador.x + jugador.width / 2,
        y: jugador.y + jugador.height / 2,
        width: 12 * escala,
        height: 12 * escala,
        velocidad: dir * velocidadChancla * escala,
        dueno: jugador,
        daño: dañoFinal,
        stun: stunFinal
    });

    // HABILIDAD DOBLE (Hermano)
    if (jugador.personaje && jugador.personaje.habilidad === "doble") {

        chanclas.push({
            x: jugador.x + jugador.width / 2,
            y: jugador.y + jugador.height / 2 + 15,
            width: 12 * escala,
            height: 12 * escala,
            velocidad: dir * velocidadChancla * escala,
            dueno: jugador,
            daño: dañoFinal,
            stun: stunFinal
        });

    }
}

function dibujarMenu() {
    ctx.fillStyle = "black";
    ctx.font = "40px Orbitron";
    ctx.fillText("Chancla's Battle", 220, 150);

    ctx.fillStyle = "#4CAF50";
    ctx.fillRect(botonJugar.x, botonJugar.y, botonJugar.width, botonJugar.height);

    ctx.fillStyle = "white";
    ctx.font = "25px Orbitron";
    ctx.fillText("JUGAR", botonJugar.x + 60, botonJugar.y + 33);
}

function dibujarGameOver() {

    ctx.fillStyle = "black";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    botones = [];

    ctx.fillStyle = "white";
    ctx.font = "40px Orbitron";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, 150);

    ctx.font = "25px Orbitron";
    ctx.fillText(ganador + " gana 🩴", canvas.width / 2, 200);

    dibujarBoton("REINICIAR", canvas.width / 2 - 100, 280, 200, 50);
}

function dibujarBoton(texto, x, y, width, height) {

    ctx.fillStyle = "#222";
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = "white";
    ctx.strokeRect(x, y, width, height);

    ctx.fillStyle = "white";
    ctx.font = "20px Orbitron";
    ctx.textAlign = "center";
    ctx.fillText(texto, x + width / 2, y + height / 2 + 7);

    botones.push({ texto, x, y, width, height });
}

function reiniciarJuego() {
    jugador1.x = canvas.width * 0.3;
    jugador2.x = canvas.width * 0.7;

    jugador1.y = suelo - jugador1.height;
    jugador2.y = suelo - jugador2.height;

    jugador1.vida = jugador1.personaje ? jugador1.personaje.vida : 100;
    jugador2.vida = jugador2.personaje ? jugador2.personaje.vida : 100;

    chanclas = [];
    ganador = "";
    estadoJuego = "jugando";
}

// ================== LOOP PRINCIPAL ==================

function cancelarCarga(jugador) {
    if (jugador === jugador1) {
        cargandoJ1 = false;
        cargaJ1 = 0;
    }
    if (jugador === jugador2) {
        cargandoJ2 = false;
        cargaJ2 = 0;
    }
}

function controlarBot() {

    // ajustar dificultad
    if (dificultadBot === "facil") {
        tiempoReaccionBot = 900;
    }
    else if (dificultadBot === "normal") {
        tiempoReaccionBot = 500;
    }
    else if (dificultadBot === "dificil") {
        tiempoReaccionBot = 250;
    }

    if (Date.now() < jugador2.stunHasta) return;

    let distancia = jugador1.x - jugador2.x;
    let absDist = Math.abs(distancia);
    let distanciaIdeal = 220;

    // Siempre mirar al jugador
    jugador2.direccion = distancia > 0 ? 1 : -1;

    // 🧠 DECISIONES (cada cierto tiempo)
    if (Date.now() - ultimaDecisionBot > tiempoReaccionBot) {

        ultimaDecisionBot = Date.now();

        if (dificultadBot === "facil") {

    if (absDist > 200) {
        accionBot = "acercarse";
    } else {
        accionBot = Math.random() < 0.4 ? "disparar" : "idle";
    }

}
if (Math.random() < 0.02) {
    accionBot = "idle";
}

else if (dificultadBot === "normal") {

    if (absDist > distanciaIdeal + 40) {
    accionBot = "acercarse";
}
else if (absDist < distanciaIdeal - 40) {
    accionBot = "retroceder";
}
    else if (absDist > 120) {
        accionBot = Math.random() < 0.6 ? "disparar" : "idle";
    }
    else {
        accionBot = Math.random() < 0.5 ? "retroceder" : "golpeFuerte";
    }

}

else if (dificultadBot === "dificil") {

    if (absDist > distanciaIdeal + 40) {
    accionBot = "acercarse";
}
else if (absDist < distanciaIdeal - 40) {
    accionBot = "retroceder";
}
    else if (absDist > 120) {
        accionBot = Math.random() < 0.8 ? "disparar" : "golpeFuerte";
    }
    else {
        accionBot = Math.random() < 0.6 ? "golpeFuerte" : "retroceder";
    }

}
    }

    // MOVIMIENTO SUAVE (cada frame)

    if (accionBot === "acercarse") {
        jugador2.x += jugador2.direccion * velocidad;
    }

    if (accionBot === "retroceder") {
        jugador2.x -= jugador2.direccion * velocidad;
    }

    if (accionBot === "disparar") {
        if (Date.now() - ultimoLanzamientoJ2 > 800) {
            lanzarChancla(jugador2, jugador2.direccion, 10);
            ultimoLanzamientoJ2 = Date.now();
        }
    }

    if (accionBot === "golpeFuerte") {
        if (Date.now() - ultimoLanzamientoJ2 > 1200) {
            lanzarChancla(jugador2, jugador2.direccion, 20);
            ultimoLanzamientoJ2 = Date.now();
        }
    }

    // Salto ocasional
    if (!jugador1.enSuelo && jugador2.enSuelo && Math.random() < 0.02) {
        jugador2.velY = fuerzaSalto;
        jugador2.enSuelo = false;
    }
}

    // dibujar 
    function dibujar() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    suelo = canvas.height - 120 * escala;

    // ===== MENU PRINCIPAL =====
    if (estadoJuego === "menu") {

        if (fondoMenu.complete) {
        ctx.drawImage(fondoMenu, 0, 0, canvas.width, canvas.height);
    }

        botones = [];

        ctx.fillStyle = "white";
        ctx.font = "bold 70px Orbitron";  // 👈 más grande
        ctx.fillStyle = "#00ffff";        // color neón
        ctx.textAlign = "center";

        // sombra para que resalte 🔥
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 20;

        ctx.font = "bold 70px Orbitron";
        ctx.textAlign = "center";

        // borde (stroke)
        ctx.lineWidth = 4;              // grosor del borde
        ctx.strokeStyle = "black";      // color del borde
        ctx.strokeText("CHANCLA'S BATTLE", canvas.width / 2, 150);

        // relleno (texto)
        ctx.fillStyle = "#ffffff";
        ctx.fillText("CHANCLA'S BATTLE", canvas.width / 2, 150);

        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 20;

        ctx.fillText("CHANCLA'S BATTLE", canvas.width / 2, 150);

        // quitar sombra después (importante)
        ctx.shadowBlur = 0;
                let btnW = 300 * escala;
                let btnH = 80 * escala;

                dibujarBoton("1 VS 1 LOCAL", canvas.width / 2 - btnW/2, 250 * escala, btnW, btnH);
                dibujarBoton("1 VS BOT", canvas.width / 2 - btnW/2, 350 * escala, btnW, btnH);

                requestAnimationFrame(dibujar);
                return;
            }

    // ===== MENU DIFICULTAD =====
    if (estadoJuego === "dificultad") {

        ctx.fillStyle = "black";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        botones = [];

        ctx.fillStyle = "white";
        ctx.font = "35px Orbitron";
        ctx.textAlign = "center";
        ctx.fillText("DIFICULTAD", canvas.width / 2, 120);

        dibujarBoton("FACIL", canvas.width / 2 - 100, 200, 200, 50);
        dibujarBoton("MEDIO", canvas.width / 2 - 100, 270, 200, 50);
        dibujarBoton("DIFICIL", canvas.width / 2 - 100, 340, 200, 50);
        dibujarBoton("VOLVER", canvas.width / 2 - 100, 410, 200, 50);

        requestAnimationFrame(dibujar);
        return;
    }

    // ===== SELECCION PERSONAJES =====
if (estadoJuego === "seleccion") {
    dibujarSeleccion();
    requestAnimationFrame(dibujar);
    return;
}

    // ===== GAME OVER =====
    if (estadoJuego === "gameover") {
        dibujarGameOver();
        requestAnimationFrame(dibujar);
        return;
    }


if (estadoJuego === "intro") {

    let tiempo = Date.now() - tiempoIntro;
    let progreso = Math.min(1, tiempo / 500);

    // 💥 SCREEN SHAKE
    let shake = (1 - progreso) * 12;
    let offsetX = (Math.random() - 0.5) * shake;
    let offsetY = (Math.random() - 0.5) * shake;

    ctx.save();
    ctx.translate(offsetX, offsetY);

    // fondo
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let centroX = canvas.width / 2;

    let nombre1 = jugador1.personaje.nombre.toUpperCase();
    let nombre2 = jugador2.personaje.nombre.toUpperCase();

    let distanciaFinal = 260 * escala;
    let inicioExtra = 500 * escala; // más épico 🔥

    let x1 = centroX - distanciaFinal - inicioExtra * (1 - progreso);
    let x2 = centroX + distanciaFinal + inicioExtra * (1 - progreso);

    let yTexto = canvas.height * 0.3;
    let yCaja = canvas.height * 0.45;

    // ===== NOMBRES =====
    ctx.font = `${50 * escala}px Orbitron`;
    ctx.textAlign = "center";

    ctx.fillStyle = jugador1.color;
    ctx.fillText(nombre1, x1, yTexto);

    ctx.fillStyle = jugador2.color;
    ctx.fillText(nombre2, x2, yTexto);

    // ===== VS IMPACTO =====
    let escalaVS = 1 + 0.6 * (1 - progreso);

    ctx.font = `${90 * escala * escalaVS}px Orbitron`;

    ctx.fillStyle = "#ff0000";
    ctx.shadowColor = "#ff0000";
    ctx.shadowBlur = 40;

    ctx.fillText("VS", centroX, yTexto);

    ctx.shadowBlur = 0;

    // ===== PERSONAJES CON GLOW =====
    ctx.shadowColor = jugador1.color;
    ctx.shadowBlur = 30;
    ctx.fillStyle = jugador1.color;
    ctx.fillRect(x1 - 50 * escala, yCaja, 100 * escala, 100 * escala);

    ctx.shadowColor = jugador2.color;
    ctx.shadowBlur = 30;
    ctx.fillStyle = jugador2.color;
    ctx.fillRect(x2 - 50 * escala, yCaja, 100 * escala, 100 * escala);

    ctx.shadowBlur = 0;

    // ===== FLASH BLANCO =====
    if (tiempo < 200) {
        ctx.fillStyle = "white";
        ctx.globalAlpha = 1 - (tiempo / 200);
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
    }

    // ===== FADE NORMAL =====
    if (tiempo < 300) {
        ctx.globalAlpha = tiempo / 300;
    } else {
        ctx.globalAlpha = 1;
    }

    ctx.restore();

    if (tiempo > 2000) {
        estadoJuego = "jugando";
    }

    requestAnimationFrame(dibujar);
    return;
}

    // ===== JUEGO NORMAL =====

    // ================== CARGA ATAQUE ==================

// Jugador 1
if (cargandoJ1) {
    let velocidadCarga = tiempoCarga;

if (jugador1.personaje && jugador1.personaje.habilidad === "rapida") {
    velocidadCarga = tiempoCarga * 0.5;
}

cargaJ1 = (Date.now() - tiempoPresionadoJ1) / velocidadCarga;
    if (cargaJ1 > 1) cargaJ1 = 1;
} else {
    cargaJ1 = 0;
}

// Jugador 2 lanzarchancla
if (cargandoJ2) {

    let velocidadCarga = tiempoCarga;

    if (jugador2.personaje && jugador2.personaje.habilidad === "rapida") {
        velocidadCarga = tiempoCarga * 0.5;
    }

    cargaJ2 = (Date.now() - tiempoPresionadoJ2) / velocidadCarga;

    if (cargaJ2 > 1) cargaJ2 = 1;

} else {
    cargaJ2 = 0;
}

// ================== BARRAS DE CARGA ==================

// J1
ctx.strokeStyle = "black";
ctx.strokeRect(jugador1.x, jugador1.y - 15 * escala, 50 * escala, 8 * escala);

ctx.fillStyle = cargaJ1 >= 1 ? "red" : "orange";
ctx.fillRect(jugador1.x, jugador1.y - 15 * escala, 50 * escala * cargaJ1, 8 * escala);


// J2
ctx.strokeStyle = "black";
ctx.strokeRect(jugador2.x, jugador2.y - 15 * escala, 50 * escala, 8 * escala);

ctx.fillStyle = cargaJ2 >= 1 ? "red" : "orange";
ctx.fillRect(jugador2.x, jugador2.y - 15 * escala, 50 * escala * cargaJ2, 8 * escala);

    // Movimiento
    if (Date.now() > jugador1.stunHasta) {
    if (teclas["a"]) {
        jugador1.x -= velocidad;
        jugador1.direccion = -1;
    }
    if (teclas["d"]) {
        jugador1.x += velocidad;
        jugador1.direccion = 1;
    }
}

   // Movimiento jugador 2
    if (modoJuego === "bot") {
    controlarBot();
} else {
    if (Date.now() > jugador2.stunHasta) {
        if (teclas["ArrowLeft"]) {
            jugador2.x -= velocidad;
            jugador2.direccion = -1;
        }
        if (teclas["ArrowRight"]) {
            jugador2.x += velocidad;
            jugador2.direccion = 1;
        }
    }
}

    // Saltar
    if (teclas["w"] && jugador1.enSuelo) {
        jugador1.velY = fuerzaSalto;
        jugador1.enSuelo = false;
    }
    if (teclas["ArrowUp"] && jugador2.enSuelo) {
        jugador2.velY = fuerzaSalto;
        jugador2.enSuelo = false;
    }

    // Gravedad
    jugador1.velY += gravedad;
    jugador1.y += jugador1.velY;
    if (jugador1.y >= suelo - jugador1.height) {
    jugador1.y = suelo - jugador1.height;
        jugador1.velY = 0;
        jugador1.enSuelo = true;
    }

    jugador2.velY += gravedad;
    jugador2.y += jugador2.velY;
    if (jugador2.y >= suelo - jugador2.height) {
    jugador2.y = suelo - jugador2.height;
        jugador2.velY = 0;
        jugador2.enSuelo = true;
    }

    // Chanclas
for (let i = chanclas.length - 1; i >= 0; i--) {
    let c = chanclas[i];
    c.x += c.velocidad;

    ctx.fillStyle = "brown";
    ctx.fillRect(c.x, c.y, c.width, c.height);

    // / J1 golpea a J2
if (
    c.dueno === jugador1 &&
    c.x < jugador2.x + jugador2.width &&
    c.x + c.width > jugador2.x &&
    c.y < jugador2.y + jugador2.height &&
    c.y + c.height > jugador2.y
) {
    jugador2.vida -= c.daño;

// aplicar stun del proyectil
jugador2.stunHasta = Date.now() + c.stun * 10;

// empujón
let empuje = (c.daño > 10) ? knockbackFuerte : knockbackBase;
jugador2.x += empuje;

// cancelar carga
cancelarCarga(jugador2);

chanclas.splice(i, 1);
continue;

}

// J2 golpea a J1
if (
    c.dueno === jugador2 &&
    c.x < jugador1.x + jugador1.width &&
    c.x + c.width > jugador1.x &&
    c.y < jugador1.y + jugador1.height &&
    c.y + c.height > jugador1.y
) {
    jugador1.vida -= c.daño;

    jugador1.stunHasta = Date.now() + c.stun * 10;

    // Empujón según daño
    let empuje = (c.daño > 10) ? knockbackFuerte : knockbackBase;
    jugador1.x -= empuje;

    // Cancelar carga del que recibe
    cancelarCarga(jugador1);

    chanclas.splice(i, 1);
    continue;
}

}

    // Vida

// ===== BARRA JUGADOR 1 =====
    let vidaMaxJ1 = jugador1.personaje ? jugador1.personaje.vida : 100;
    let vidaRatioJ1 = jugador1.vida / vidaMaxJ1;

    ctx.shadowColor = "lime";
    ctx.shadowBlur = 10;


    // fondo
    ctx.fillStyle = "black";
    ctx.fillRect(20 * escala, 20 * escala, 200 * escala, 20 * escala);

    // vida (color visible)
    ctx.fillStyle = "lime";
    ctx.fillRect(20 * escala, 20 * escala, 200 * escala * vidaRatioJ1, 20 * escala);

    // borde
    ctx.strokeStyle = "white";
    ctx.strokeRect(20 * escala, 20 * escala, 200 * escala, 20 * escala);

    ctx.strokeRect(20 * escala, 20 * escala, 200 * escala, 20 * escala);

    ctx.font = `${16 * escala}px Orbitron`;
    let nombreJ1 = jugador1.personaje ? jugador1.personaje.nombre : "Jugador 1";
    ctx.textAlign = "center";
    ctx.fillText(nombreJ1, 20 * escala + (200 * escala) / 2, 60 * escala);


// ===== BARRA JUGADOR 2 =====
    let vidaMaxJ2 = jugador2.personaje ? jugador2.personaje.vida : 100;
    let vidaRatioJ2 = jugador2.vida / vidaMaxJ2;

    ctx.shadowColor = "red";
    ctx.shadowBlur = 10;


    // fondo
    ctx.fillStyle = "black";
    ctx.fillRect(canvas.width - 220 * escala, 20 * escala, 200 * escala, 20 * escala);

    // vida
    ctx.fillStyle = "red";
    ctx.fillRect(canvas.width - 220 * escala, 20 * escala, 200 * escala * vidaRatioJ2, 20 * escala);

    // borde
    ctx.strokeStyle = "white";
    ctx.strokeRect(canvas.width - 220 * escala, 20 * escala, 200 * escala, 20 * escala);

    ctx.strokeRect(canvas.width - 220 * escala, 20 * escala, 200 * escala, 20 * escala);

    ctx.font = `${16 * escala}px Orbitron`;
    let nombreJ2 = jugador2.personaje ? jugador2.personaje.nombre : "Jugador 2";
    ctx.textAlign = "center";
    ctx.fillText(
        nombreJ2,
        (canvas.width - 220 * escala) + (200 * escala) / 2,
        60 * escala
    );

   

    dibujarJugador(jugador1);
    dibujarJugador(jugador2);

    if (jugador1.vida <= 0) {
        ganador = "Jugador 2";
        estadoJuego = "gameover";
    }
    if (jugador2.vida <= 0) {
        ganador = "Jugador 1";
        estadoJuego = "gameover";
    }

    requestAnimationFrame(dibujar);
}


// ================== INICIAR ==================
dibujar();

