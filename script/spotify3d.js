import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { manageScene } from './sceneVisibility.js';

const container = document.getElementById('spotify3d');

manageScene(container, ['#spotifyPresentation', '#destination', '#destinationPresentation'], function (ready) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        100
    );

    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.transmissionResolutionScale = 0.75;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);


    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0x050505);

    function createPanel(color, intensity, width, height, x, y, z) {

        const geometry = new THREE.PlaneGeometry(width, height);

        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(color).multiplyScalar(intensity),
            side: THREE.DoubleSide
        });

        const panel = new THREE.Mesh(geometry, material);

        panel.position.set(x, y, z);
        panel.lookAt(0, 0, 0);

        studio.add(panel);
    }

    createPanel(0xff377e, 6, 1.5, 5, -4, 1, 2);
    createPanel(0x4747ff, 7, 1.5, 5, 4, -1, 2);
    createPanel(0xffffff, 5, 5, 1, 0, 4, 2);
    createPanel(0xb066ff, 4, 4, 2, 0, -4, -2);
    createPanel(0xffffff, 3, 1, 4, 2, 1, -4);

    const pmrem = new THREE.PMREMGenerator(renderer);

    scene.environment = pmrem.fromScene(studio).texture;

    studio.traverse(function (child) {
        if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
        }
    });

    pmrem.dispose();


    const glassMaterial = new THREE.MeshPhysicalMaterial({

        color: 0xffffff,

        metalness: 0,
        roughness: 0.035,

        transmission: 1,
        thickness: 0,
        ior: 1.45,

        iridescence: 1,
        iridescenceIOR: 1.33,
        iridescenceThicknessRange: [200, 450],

        clearcoat: 0.3,
        clearcoatRoughness: 0.02,

        envMapIntensity: 2

    });


    const controls = new OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;

    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;


    const loader = new GLTFLoader();

    loader.load('../asset/models/spotify.glb', function (gltf) {

        const model = gltf.scene;

        model.rotation.x = Math.PI / 2;

        model.traverse(function (child) {

            if (child.isMesh) {

                child.material = glassMaterial;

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

        console.log("Spotify chargé !");
        ready();

    }, undefined, function (error) {

        console.error(error);

    });


    let previousWidth = 0;
    let previousHeight = 0;

    function resize() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;
        if (width === previousWidth && height === previousHeight) return;

        previousWidth = width;
        previousHeight = height;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        camera.position.setLength(Math.max(5, 4.5 / camera.aspect));
    }

    function render(delta) {
        controls.update(delta);
        renderer.render(scene, camera);
    }

    resize();
    return { resize, render };
});
