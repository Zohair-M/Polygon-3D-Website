import * as THREE from 'three';

// Standard relative image paths (Vite-free paths for the browser)
const heroImage = './src/assets/hero.png';
const moonImage = './src/assets/moon.jpg';

// 1. Scene, Camera, & Renderer Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

// Camera starting position
camera.position.setZ(30);

// 2. Personalized Lighting Setup (Two-Tone Cinematic lighting)
const pointLight = new THREE.PointLight(0xffffff, 120); // Primary bright white key light
pointLight.position.set(10, 10, 10);

// Personalization: Soft violet/blue fill light to cast colorful shadows on the dark sides of shapes
const violetLight = new THREE.PointLight(0x7f00ff, 80); 
violetLight.position.set(-10, -10, -5);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // Subtle global fill light
scene.add(pointLight, violetLight, ambientLight);


// 3. SHAPE 1: Spinning Torus (Donut)
const torusGeo = new THREE.TorusGeometry(10, 3, 16, 100);
const torusMat = new THREE.MeshStandardMaterial({ color: 0xff6347, roughness: 0.4 });
const torus = new THREE.Mesh(torusGeo, torusMat);
scene.add(torus);


// 4. SHAPE 2: Custom Textured Cube (Snow Flake)
const cubeTexture = new THREE.TextureLoader().load(heroImage);
const cubeGeo = new THREE.BoxGeometry(4, 4, 4);
const cubeMat = new THREE.MeshBasicMaterial({ map: cubeTexture });
const cube = new THREE.Mesh(cubeGeo, cubeMat);
cube.position.set(-6, 3, 12); // Stays at Z = 12
scene.add(cube);


// 5. SHAPE 3: Textured Celestial Planet/Moon (Moved in front of the cube)
const moonTexture = new THREE.TextureLoader().load(moonImage);
const sphereGeo = new THREE.SphereGeometry(3, 32, 32);
const sphereMat = new THREE.MeshStandardMaterial({ 
  map: moonTexture, 
  roughness: 0.8, 
  metalness: 0.1 
});
const planet = new THREE.Mesh(sphereGeo, sphereMat);

// Position planet on screen space
planet.position.set(3, 1, 25); 
scene.add(planet);


// 6. SHAPE 4: Star Field Generator (With personalized colors)
function addStar() {
  const starGeo = new THREE.SphereGeometry(0.25, 24, 24);
  
  // Personalization: Randomly select between white, warm soft-yellow, and cool blue stars
  const colors = [0xfbffef, 0xfcf0aa, 0xaaccff];
  const selectedColor = colors[Math.floor(Math.random() * colors.length)];
  
  const starMat = new THREE.MeshBasicMaterial({ color: selectedColor });
  const star = new THREE.Mesh(starGeo, starMat);

  // Distribute widely throughout space
  const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(200));
  star.position.set(x, y, z);
  scene.add(star);
}
Array(200).fill().forEach(addStar);


// 7. Dynamic Camera Scroll Animation
function moveCamera() {
  const t = document.body.getBoundingClientRect().top;

  // Gently rotate shapes as the user scrolls
  cube.rotation.y += 0.01;
  cube.rotation.z += 0.01;

  planet.rotation.x += 0.005;
  planet.rotation.y += 0.0075;

  // Move camera based on scroll depth
  camera.position.z = 30 + t * -0.04;
  camera.position.x = t * -0.002;
  camera.rotation.y = t * -0.0002;
}

document.body.onscroll = moveCamera;
moveCamera(); // Set initial positions


// 8. Infinite Game Loop
function animate() {
  requestAnimationFrame(animate);

  // Background rotations to keep the scene active
  torus.rotation.x += 0.003;
  torus.rotation.y += 0.001;
  torus.rotation.z += 0.002;

  cube.rotation.y += 0.002;
  planet.rotation.y += 0.004;

  renderer.render(scene, camera);
}

animate();


// 9. Window Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});