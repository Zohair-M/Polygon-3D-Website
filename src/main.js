import './style.css';

import * as THREE from 'three';
// Imports the custom profile texture and planet texture
import heroImage from './assets/hero.png';
import moonImage from './assets/moon.jpg';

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

// Soft violet/blue fill light to cast colorful shadows on the dark sides of shapes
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


// 5. SHAPE 3: Textured Celestial Planet/Moon + Custom Ice Rings
const moonTexture = new THREE.TextureLoader().load(moonImage);
const sphereGeo = new THREE.SphereGeometry(3, 32, 32);
const sphereMat = new THREE.MeshStandardMaterial({ 
  map: moonTexture, 
  roughness: 0.8, 
  metalness: 0.1 
});
const planet = new THREE.Mesh(sphereGeo, sphereMat);
planet.position.set(3, 1, 25); 
scene.add(planet);

// Creates an icy, semi-translucent space ring around the planet
const ringGeo = new THREE.RingGeometry(3.8, 5.5, 64);
const ringMat = new THREE.MeshStandardMaterial({ 
  color: 0x85adff, 
  side: THREE.DoubleSide, 
  transparent: true, 
  opacity: 0.6,
  roughness: 0.3
});
const ring = new THREE.Mesh(ringGeo, ringMat);
// Tilts the ring relative to the planet
ring.rotation.x = Math.PI / 1.8;
ring.rotation.y = Math.PI / 12;
planet.add(ring); // Adds it directly to the planet makes it orbit and move automatically


// 6. SHAPE 4: Star Field / Cosmic Snowfall Generator
const snowflakes = []; // Stores references to our particles so we can animate them

function addStar() {
  const starGeo = new THREE.SphereGeometry(0.2, 16, 16);
  
  // Randomly selects between white, warm soft-yellow, and cool blue particles
  const colors = [0xfbffef, 0xfcf0aa, 0xaaccff];
  const selectedColor = colors[Math.floor(Math.random() * colors.length)];
  
  const starMat = new THREE.MeshBasicMaterial({ color: selectedColor });
  const star = new THREE.Mesh(starGeo, starMat);

  // Distributes widely throughout space
  const [x, y, z] = Array(3).fill().map(() => THREE.MathUtils.randFloatSpread(200));
  star.position.set(x, y, z);
  scene.add(star);
  
  // Track this particle in our array to animate its descent
  snowflakes.push(star);
}
Array(250).fill().forEach(addStar);


// 7. Interactive Mouse Parallax (Normalize cursor position)
let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {
  // Normalize mouse position to range between -1 and 1
  mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});


// 8. Dynamic Camera Scroll Tracker
let scrollY = 0;

function moveCamera() {
  scrollY = document.body.getBoundingClientRect().top;

  // Additional subtle scroll-triggered rotations
  cube.rotation.y += 0.01;
  cube.rotation.z += 0.01;

  planet.rotation.x += 0.005;
}

document.body.onscroll = moveCamera;
moveCamera(); // Initializes the tracking state


// 9. Infinite Game Loop
function animate() {
  requestAnimationFrame(animate);

  // Background rotations of the main torus
  torus.rotation.x += 0.003;
  torus.rotation.y += 0.001;
  torus.rotation.z += 0.002;

  // Continuous background spin on the custom cube and planet/ring
  cube.rotation.y += 0.002;
  planet.rotation.y += 0.003;

  // The "stars" behave like gentle falling cosmic snow
  snowflakes.forEach((flake) => {
    flake.position.y -= 0.05; // falling speed
    // If a snowflake drifts too far down, this resets it to the top of the canvas
    if (flake.position.y < -100) {
      flake.position.y = 100;
    }
  });

  // Customize: Merge Scroll and Mouse movements with a smooth "Lerp" transition
  const targetZ = 30 + scrollY * -0.04;
  const targetX = (scrollY * -0.002) + (mouseX * 1.5); // Moves slightly left/right on mouse hover
  const targetY = (mouseY * 1.5);                      // Moves slightly up/down on mouse hover

  // Linear interpolation: smoothly slide 5% of the distance toward the target values each frame
  camera.position.z += (targetZ - camera.position.z) * 0.05;
  camera.position.x += (targetX - camera.position.x) * 0.05;
  camera.position.y += (targetY - camera.position.y) * 0.05;

  renderer.render(scene, camera);
}

animate();


// 10. Window Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});