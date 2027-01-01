const TIPOS_POR_FORMATO = {
  webm: ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp8', 'video/webm'],
  mp4: ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4'],
  mkv: ['video/x-matroska;codecs=avc1,opus', 'video/x-matroska']
};
const BITRATE_POR_ALTURA = { 480: 800000, 720: 1500000, 1080: 2500000 };
const INTERVALO_FRAGMENTOS_MS = 1000;
const TEXTO_GRABANDO = '● Grabando pantalla...';

const btnIniciar = document.getElementById('btnIniciar');
const btnPausar = document.getElementById('btnPausar');
const btnDetener = document.getElementById('btnDetener');
const btnDescargar = document.getElementById('btnDescargar');
const preview = document.getElementById('preview');
const estado = document.getElementById('estado');
const selectCalidad = document.getElementById('calidad');
const selectFps = document.getElementById('fps');
const selectFormato = document.getElementById('formato');
const checkMic = document.getElementById('audioMic');
const checkSistema = document.getElementById('audioSistema');

let mediaRecorder = null;
let streamPantalla = null;
let streamMic = null;
let fragmentos = [];
let descarga = null;

function mostrarEstado(texto, grabando = false) {
  estado.textContent = texto;
  estado.classList.toggle('grabando-texto', grabando);
}

function detenerPistas() {
  [streamPantalla, streamMic].forEach(stream => stream?.getTracks().forEach(pista => pista.stop()));
  streamPantalla = null;
  streamMic = null;
}

function obtenerTipoMime(formato) {
  return TIPOS_POR_FORMATO[formato].find(tipo => MediaRecorder.isTypeSupported(tipo));
}

function liberarGrabacionAnterior() {
  if (descarga) URL.revokeObjectURL(descarga.url);
  descarga = null;
  fragmentos = [];
  btnDescargar.disabled = true;
}

async function capturarStream(altura, fps) {
  streamPantalla = await navigator.mediaDevices.getDisplayMedia({
    video: { frameRate: { ideal: fps, max: fps }, height: { ideal: altura, max: altura } },
    audio: checkSistema.checked
  });
  if (checkMic.checked) streamMic = await navigator.mediaDevices.getUserMedia({ audio: true });

  return new MediaStream([
    ...streamPantalla.getVideoTracks(),
    ...(checkSistema.checked ? streamPantalla.getAudioTracks() : []),
    ...(streamMic?.getAudioTracks() ?? [])
  ]);
}

function crearGrabador(stream, altura, formato) {
  const mimeType = obtenerTipoMime(formato);
  const grabador = new MediaRecorder(stream, { videoBitsPerSecond: BITRATE_POR_ALTURA[altura], mimeType });
  grabador.ondataavailable = ({ data }) => {
    if (data?.size > 0) fragmentos.push(data);
  };
  grabador.onstop = () => finalizarGrabacion(new Blob(fragmentos, { type: mimeType }), formato);
  return grabador;
}

function finalizarGrabacion(grabacion, extension) {
  descarga = { url: URL.createObjectURL(grabacion), extension };
  detenerPistas();
  preview.srcObject = null;
  preview.src = descarga.url;
  preview.muted = false;
  preview.controls = true;
  btnIniciar.disabled = false;
  btnPausar.disabled = true;
  btnPausar.textContent = 'Pausar';
  btnDetener.disabled = true;
  btnDescargar.disabled = false;
  mostrarEstado('Grabación finalizada. Lista para descargar.');
}

async function iniciarGrabacion() {
  try {
    liberarGrabacionAnterior();
    const altura = Number(selectCalidad.value);
    const formato = selectFormato.value;
    const stream = await capturarStream(altura, Number(selectFps.value));

    preview.srcObject = stream;
    mediaRecorder = crearGrabador(stream, altura, formato);
    streamPantalla.getVideoTracks()[0].addEventListener('ended', detenerGrabacion);
    mediaRecorder.start(INTERVALO_FRAGMENTOS_MS);

    preview.controls = false;
    preview.muted = true;
    btnIniciar.disabled = true;
    btnPausar.disabled = false;
    btnDetener.disabled = false;
    mostrarEstado(TEXTO_GRABANDO, true);
  } catch (err) {
    mostrarEstado(`Error o cancelado: ${err.message}`);
    detenerPistas();
  }
}

function alternarPausa() {
  if (mediaRecorder?.state === 'recording') {
    mediaRecorder.pause();
    btnPausar.textContent = 'Reanudar';
    mostrarEstado('Grabación en pausa.');
  } else if (mediaRecorder?.state === 'paused') {
    mediaRecorder.resume();
    btnPausar.textContent = 'Pausar';
    mostrarEstado(TEXTO_GRABANDO, true);
  }
}

function detenerGrabacion() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
}

function descargarGrabacion() {
  if (!descarga) return;
  const enlace = document.createElement('a');
  enlace.href = descarga.url;
  enlace.download = `grabacion-canaima-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.${descarga.extension}`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}

[...selectFormato.options].forEach(opcion => { opcion.disabled = !obtenerTipoMime(opcion.value); });

btnIniciar.addEventListener('click', iniciarGrabacion);
btnPausar.addEventListener('click', alternarPausa);
btnDetener.addEventListener('click', detenerGrabacion);
btnDescargar.addEventListener('click', descargarGrabacion);
