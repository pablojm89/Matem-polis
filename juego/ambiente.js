let audio, intervalo, pulso=0;
function nota(frecuencia,volumen,duracion) {
  const ahora=audio.currentTime, onda=audio.createOscillator(), ganancia=audio.createGain();
  onda.type='sine';
  onda.frequency.value=frecuencia;
  ganancia.gain.setValueAtTime(0,ahora);
  ganancia.gain.linearRampToValueAtTime(volumen,ahora+.04);
  ganancia.gain.exponentialRampToValueAtTime(.0001,ahora+duracion);
  onda.connect(ganancia).connect(audio.destination);
  onda.start();onda.stop(ahora+duracion);
}
export function sonido(estado) {
  const b=document.querySelector('[data-accion="sonido"]');
  if (intervalo) {
    clearInterval(intervalo); intervalo=null;
    audio.suspend();
    b.textContent='♫ Sonido';
    return;
  }
  if (!window.AudioContext) {b.textContent='Sin audio disponible';return;}
  audio??=new AudioContext();
  audio.resume();
  b.textContent='♫ Silenciar';
  const compas=()=>{
    if (document.hidden) return;
    const s=estado(), fase=Math.floor(s.partida.jornada.segundos/375);
    const escala=[261.63,329.63,392,440,523.25,392,329.63,293.66];
    const raiz=escala[(pulso+Math.floor(s.barrio.paso/3))%8]*(fase>=2?.75:1);
    nota(raiz,.028,1.3);
    if (s.partida.hechas.length>2 && pulso%2===0) nota(raiz/2,.016,2);
    pulso++;
  };
  compas(); intervalo=setInterval(compas,1850);
}
export function ambiente(s) {
  const p=s.partida;
  const horno=p.hechas.includes('panaderia')&&!p.por_inaugurar.includes('panaderia');
  const pan=document.querySelector('[data-edificio="panaderia"]');
  if (horno) pan.insertAdjacentHTML('beforeend','<i class="humo"></i><i class="humo otro"></i>');
  if (p.obras.length) document.querySelector('.obra .edificio')?.insertAdjacentHTML('beforeend',
    '<svg class="operario" viewBox="0 0 42 46" aria-hidden="true"><path d="M13 44V29H24V44" fill="none" stroke="#255673" stroke-width="7"/><rect x="9" y="16" width="18" height="19" rx="4" fill="#ec672c"/><circle cx="18" cy="12" r="9" fill="#eda478"/><circle cx="23" cy="12" r="1.5"/><path fill="#ffc738" d="M7 10a11 10 0 0122 0h4v2H6z"/><g stroke-linecap="round"><path d="M19 22L33 21" stroke="#eda478" stroke-width="5"/><path d="M33 24V10" stroke="#754429" stroke-width="3"/><path d="M29 10H38" stroke="#405353" stroke-width="6"/></g></svg>');
}
