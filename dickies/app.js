const words = [...document.querySelectorAll('.slogan')];
const toggle = document.querySelector('.motion-toggle');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = 0;
let paused = reduced.matches;
let interval;
function stop(){ window.clearInterval(interval); }
function start(){
  stop();
  if(paused || document.hidden) return;
  interval = window.setInterval(() => {
    words[active].classList.remove('is-active');
    active = (active + 1) % words.length;
    words[active].classList.add('is-active');
  }, 1300);
}
function updateToggle(){
  toggle.setAttribute('aria-pressed', String(paused));
  toggle.setAttribute('aria-label', paused ? '메인 문구 자동 전환 재생' : '메인 문구 자동 전환 일시정지');
  toggle.textContent = paused ? '▷' : 'Ⅱ';
}
toggle.addEventListener('click', () => { paused = !paused; updateToggle(); start(); });
reduced.addEventListener('change', event => { paused = event.matches; updateToggle(); start(); });
document.addEventListener('visibilitychange', start);
updateToggle();
start();

const navLinks = [...document.querySelectorAll('nav a')];
const sections = ['main', 'campaign', 'about', 'pop-up'].map(id => document.getElementById(id));
let scheduled = false;
function updateNav(){
  let current = 'main';
  for (const section of sections) if(section.getBoundingClientRect().top <= window.innerHeight * .4) current = section.id;
  for (const link of navLinks) { if(link.hash === `#${current}`) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current'); }
  scheduled = false;
}
window.addEventListener('scroll', () => { if(!scheduled){scheduled=true;requestAnimationFrame(updateNav);} }, {passive:true});
updateNav();


// Preserve the original Figma camera angle, positions, skew and image proportions.
const referencePoses = [[0,163.599823,451.687683,0.938876331,-0.344254643,0.127521738,0.991835773,1.480469,146.280029],[2,297.128235,452.19339,0.986510098,-0.163700372,0.135871068,0.990726531,197.320313,79.719971],[3,302.957367,435.365601,0.997103989,-0.076050304,0.111722194,0.993739486,549.320313,23.400024],[4,180.543625,468.884857,0.996988952,0.077543586,0.089574233,0.995980144,899,0],[5,116.043098,505.680725,0.680781543,-0.732486486,0.102831692,0.994698822,1004,95],[7,354.141571,554.437805,0.977010429,-0.213191584,0.102806844,0.994701326,622.5,157.75],[6,376.809479,548.870789,0.998701036,-0.050954137,0.132927462,0.991125762,169.160156,183.400024],[1,117.348846,497.623779,0.97078073,0.23996827,0.138900131,0.990306437,0.199219,155.23999]];
const collectionArt = document.querySelector('.collection-art');
const referenceStage = document.querySelector('.collection-reference-stage');
const collectionPhotos = [...document.querySelectorAll('.collection-photo')];
const initialSlots = collectionPhotos.map((_, i) => referencePoses.findIndex(p => p[0] === i));
let collectionFrame = 0, collectionTime = 0, collectionPrevious = null, collectionVisible = true;
function interpolatePose(slot){
  const base = Math.floor(slot), t = slot - base;
  const p = offset => referencePoses[((base + offset) % 8 + 8) % 8];
  const p0=p(-1), p1=p(0), p2=p(1), p3=p(2);
  return p1.map((value,k) => k===0 ? value : .5*((2*value)+(-p0[k]+p2[k])*t+(2*p0[k]-5*value+4*p2[k]-p3[k])*t*t+(-p0[k]+3*value-3*p2[k]+p3[k])*t*t*t));
}
function drawCollection(time){
  const progress = time / 40000 * 8;
  collectionPhotos.forEach((photo,i) => {
    const slot = (initialSlots[i] + progress) % 8;
    const p = interpolatePose(slot);
    photo.style.width = `${p[1]}px`;
    photo.style.height = `${p[2]}px`;
    photo.style.transform = `matrix(${p[3]},${p[4]},${p[5]},${p[6]},${p[7]},${p[8]})`;
    photo.style.zIndex = String(100 + Math.round(80*Math.cos((slot-5.5)/8*Math.PI*2)));
  });
}
function tickCollection(now){
  if(collectionPrevious !== null) collectionTime += Math.min(now-collectionPrevious,100);
  collectionPrevious=now;
  drawCollection(collectionTime);
  collectionFrame=requestAnimationFrame(tickCollection);
}
function updateCollectionMotion(){
  cancelAnimationFrame(collectionFrame);
  collectionPrevious=null;
  if(reduced.matches) drawCollection(0);
  else if(!document.hidden && collectionVisible) collectionFrame=requestAnimationFrame(tickCollection);
}
if(collectionArt && referenceStage){
  const sizeCollection = () => { referenceStage.style.transform=`scale(${collectionArt.clientWidth/1135})`; };
  sizeCollection(); drawCollection(0);
  new ResizeObserver(sizeCollection).observe(collectionArt);
  new IntersectionObserver(entries => {collectionVisible=entries[0].isIntersecting;updateCollectionMotion();},{rootMargin:'100px'}).observe(collectionArt);
  document.addEventListener('visibilitychange',updateCollectionMotion);
  reduced.addEventListener('change',updateCollectionMotion);
  updateCollectionMotion();
}
