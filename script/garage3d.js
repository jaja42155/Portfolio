import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('garage3d');

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(0, 0, 6);

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);

container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);

const environment = new RoomEnvironment();

scene.environment = pmrem.fromScene(environment).texture;
scene.environmentIntensity = 2.5;

environment.dispose();
pmrem.dispose();

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(5, 5, 5);
scene.add(light);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.enableZoom = false;
controls.enablePan = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.5;

const loader = new GLTFLoader();

loader.load('../asset/models/garage404.glb', function (gltf) {

    const model = gltf.scene;

    model.rotation.x = Math.PI / 2;

    model.traverse(function (child) {

        if (child.isMesh) {

            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

            materials.forEach(function (material) {

                material.metalness = 0.5;
                material.roughness = 0.12;
                material.needsUpdate = true;

            });

        }

    });

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    model.position.sub(center);

    const group = new THREE.Group();
    group.add(model);

    const maxSize = Math.max(size.x, size.y, size.z);

    group.scale.setScalar(3 / maxSize);

    scene.add(group);

    console.log("Le modele est charge");

}, undefined, function (error) {

    console.error(error);

});

function animate() {

    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);

}

animate();

window.addEventListener('resize', function () {

    camera.aspect = container.clientWidth / container.clientHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

});