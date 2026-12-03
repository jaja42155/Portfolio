import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const panelOrder = [
    'AudioPlayer',
    'Library',
    'ProjectOverview',
    'Technologies'
];

const firstAppearance = 0.15;
const appearanceDuration = 0.20;
const numberOfTurns = 2;

const shadowOpacity = 0.45;
const shadowDistance = 0.25;

const container = document.getElementById('vinyl3d');
const presentation = document.getElementById('spotifyPresentation');
const vinylScene = document.getElementById('vinylScene');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#2DB37B');

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enableZoom = false;
controls.enablePan = false;
controls.rotateSpeed = 0.6;

const pmrem = new THREE.PMREMGenerator(renderer);
const environment = new RoomEnvironment();

scene.environment = pmrem.fromScene(environment, 0.04).texture;
scene.environmentIntensity = 0.35;

environment.dispose();
pmrem.dispose();

const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x999999,
    1.2
);

scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 2);

mainLight.position.set(-4, 3, 5);
scene.add(mainLight);

const backLight = new THREE.DirectionalLight(0xffffff, 1.5);

backLight.position.set(3, -2, -5);
scene.add(backLight);

const sceneGroup = new THREE.Group();
scene.add(sceneGroup);

const layout = new THREE.Group();
sceneGroup.add(layout);

const disc = new THREE.Group();

const panels = [];

const rotationAxis = new THREE.Vector3(0, 1, 0);

let compositionBounds = null;
let loaded = false;
let rotation = 0;
let floorY = 0;
let discShadow;

function createShadow() {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 512;

    const context = canvas.getContext('2d');

    const gradient = context.createRadialGradient(
        256, 256, 0,
        256, 256, 256
    );

    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
    gradient.addColorStop(0.4, 'rgba(0, 0, 0, 0.6)');
    gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: shadowOpacity,
        depthWrite: false,
        toneMapped: false
    });

    const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        material
    );

    shadow.renderOrder = -1;
    shadow.rotation.x = -Math.PI / 2;

    scene.add(shadow);

    return shadow;

}

function updateShadow(shadow, object, appearance = 1) {

    const box = new THREE.Box3().setFromObject(object);

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    shadow.position.set(
        center.x,
        floorY,
        center.z
    );

    shadow.scale.set(
        size.x * 1.2,
        size.x * 0.65,
        1
    );

    shadow.visible = object.visible;
    shadow.material.opacity = shadowOpacity * appearance;

}

function createPanel(model, name) {

    const glass = model.getObjectByName(name + '_Glass');
    const text = model.getObjectByName(name + '_Text');

    if (!glass || !text) {

        if (glass) glass.visible = false;
        if (text) text.visible = false;

        console.log('Panneau ignoré : ' + name);

        return;

    }

    scene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(glass);
    const position = box.getCenter(new THREE.Vector3());

    const group = new THREE.Group();

    layout.add(group);

    group.position.copy(position);

    group.attach(glass);
    group.attach(text);

    panels.push({
        name: name,
        group: group,
        position: position.clone(),
        shadow: null
    });

    console.log('Panneau chargé : ' + name);

}

const loader = new GLTFLoader();

loader.load('../asset/models/vinyl.glb', function (gltf) {

    const model = gltf.scene;

    layout.add(model);

    const vinyl = model.getObjectByName('Vinyl');

    if (!vinyl) {

        console.error('Vinyl introuvable');

        return;

    }

    scene.updateMatrixWorld(true);

    const vinylBox = new THREE.Box3().setFromObject(vinyl);

    const vinylCenter = vinylBox.getCenter(new THREE.Vector3());
    const vinylSize = vinylBox.getSize(new THREE.Vector3());

    layout.add(disc);

    disc.position.copy(vinylCenter);

    disc.attach(vinyl);

    vinyl.traverse(function (child) {

        if (child.isMesh) {

            const materials = Array.isArray(child.material)
                ? child.material
                : [child.material];

            materials.forEach(function (material) {

                if (material.isMeshStandardMaterial) {

                    material.metalness = 0;

                }

            });

        }

    });

    panelOrder.forEach(function (name) {

        createPanel(model, name);

    });

    if (vinylSize.x <= vinylSize.y && vinylSize.x <= vinylSize.z) {

        rotationAxis.set(1, 0, 0);

    } else if (vinylSize.y <= vinylSize.z) {

        rotationAxis.set(0, 1, 0);

    } else {

        rotationAxis.set(0, 0, 1);

    }

    layout.position.copy(vinylCenter).negate();

    sceneGroup.scale.setScalar(
        5 / Math.max(vinylSize.x, vinylSize.y, vinylSize.z)
    );

    const direction = new THREE.Vector3(0.1, 0.3, 1).normalize();

    sceneGroup.quaternion.setFromUnitVectors(
        rotationAxis,
        direction
    );

    scene.updateMatrixWorld(true);

    compositionBounds = new THREE.Box3().setFromObject(sceneGroup);

    floorY = compositionBounds.min.y - shadowDistance;

    discShadow = createShadow();

    panels.forEach(function (panel) {

        panel.shadow = createShadow();

        panel.group.visible = false;
        panel.shadow.visible = false;

    });

    updateShadow(discShadow, disc);

    loaded = true;

    resize();

    console.log('Présentation chargée !');

}, undefined, function (error) {

    console.error(error);

});

function resize() {

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width === 0 || height === 0) return;

    camera.aspect = width / height;

    let distance = 8 / Math.min(1, camera.aspect);

    if (compositionBounds) {

        const x = Math.max(
            Math.abs(compositionBounds.min.x),
            Math.abs(compositionBounds.max.x)
        );

        const y = Math.max(
            Math.abs(compositionBounds.min.y),
            Math.abs(compositionBounds.max.y),
            Math.abs(floorY)
        );

        const fov = Math.tan(
            THREE.MathUtils.degToRad(camera.fov / 2)
        );

        distance = Math.max(
            distance,
            compositionBounds.max.z +
            Math.max(x / (fov * camera.aspect), y / fov) * 1.12
        );

    }

    camera.position.setLength(distance);
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

}

new ResizeObserver(resize).observe(container);

resize();

function animate() {

    requestAnimationFrame(animate);

    const top = presentation.getBoundingClientRect().top;

    const distance = presentation.offsetHeight - vinylScene.offsetHeight;

    const progress = Math.max(
        0,
        Math.min(1, -top / Math.max(1, distance))
    );

    const targetRotation = progress * Math.PI * 2 * numberOfTurns;

    rotation += (targetRotation - rotation) * 0.08;

    disc.quaternion.setFromAxisAngle(rotationAxis, rotation);

    if (loaded) {

        updateShadow(discShadow, disc);

        const duration = Math.min(
            appearanceDuration,
            (0.95 - firstAppearance) / Math.max(1, panels.length)
        );

        panels.forEach(function (panel, index) {

            const start = firstAppearance + index * duration;
            const end = start + duration;

            const appearance = THREE.MathUtils.smoothstep(
                progress,
                start,
                end
            );

            panel.group.visible = progress >= start;

            panel.group.scale.setScalar(
                Math.max(0.001, appearance)
            );

            panel.group.position.copy(disc.position);

            panel.group.position.lerp(
                panel.position,
                appearance
            );

            updateShadow(
                panel.shadow,
                panel.group,
                appearance
            );

        });

    }

    controls.update();

    renderer.render(scene, camera);

}

animate();