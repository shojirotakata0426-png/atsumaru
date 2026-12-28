const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const quietUI=()=>document.documentElement.classList.contains('still');
function setMotion(off){
  document.documentElement.classList.toggle('still',off);
}
setMotion(motionPreference.matches);
motionPreference.addEventListener?.('change',ev=>setMotion(ev.matches));