// O símbolo da Pongu em 3D (anel, ponto, haste). Medidas tiradas do SVG, divididas pelo raio 44.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, TorusGeometry, SphereGeometry,
  CapsuleGeometry, MeshStandardMaterial, HemisphereLight, DirectionalLight,
} from 'three';

export function lente(caixa: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.z = 6.6;

  const u = 1 / 44;
  const laranja = new MeshStandardMaterial({ color: 0xff5a1f, roughness: 0.38 });
  const preto = new MeshStandardMaterial({ color: 0x111111, roughness: 0.25 });
  const anel = new Mesh(new TorusGeometry(1, 8 * u, 40, 120), laranja);
  const ponto = new Mesh(new SphereGeometry(14 * u, 48, 32), preto);
  const haste = new Mesh(new CapsuleGeometry(8 * u, 40 * u, 12, 32), laranja);
  haste.position.set(-36 * u, -28 * u, 0);

  const simbolo = new Group();
  simbolo.add(anel, ponto, haste);
  simbolo.position.y = 0.24; // centra o conjunto
  scene.add(simbolo, new HemisphereLight(0xffffff, 0x8a7f70, 2.2));
  const sol = new DirectionalLight(0xffffff, 2);
  sol.position.set(2, 3, 4);
  scene.add(sol);

  const medir = () => {
    const lado = caixa.clientWidth;
    renderer.setSize(lado, lado);
  };
  medir();
  new ResizeObserver(medir).observe(caixa);
  caixa.append(renderer.domElement);
  caixa.classList.add('pronta');

  let px = 0, py = 0;
  addEventListener('pointermove', (e) => {
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const desenhar = (t: number) => {
    simbolo.rotation.y = Math.sin(t / 2400) * 0.35 + px * 0.5 + scrollY / 500;
    simbolo.rotation.x = py * 0.3;
    renderer.render(scene, camera);
  };
  // Só desenha quando está visível no ecrã.
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? desenhar : null)).observe(caixa);
}
