const topo = document.querySelector('.topo');
const aurora = document.querySelector('.aurora');
if (topo && aurora && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => {
    aurora.classList.toggle('parado', !e.isIntersecting);
  }).observe(topo);
}
