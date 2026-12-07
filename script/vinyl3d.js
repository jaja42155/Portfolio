import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { manageScene } from './sceneVisibility.js';

const shadowOpacity = 0.45;
const shadowOffsetX = 0.15;
const shadowOffsetY = -0.22;
const shadowSize = 1.35;
const shadowBlur = 25;
const shadowGap = 0.15;
const numberOfTurns = 2;
const firstAppearance = 0.15;
const appearanceDuration = 0.20;
const maxPixelRatio = 1.25;

const container = document.getElementById('vinyl3d');
const presentation = document.getElementById('spotifyPresentation');
const vinylScene = document.getElementById('vinylScene');

if (container && presentation && vinylScene) {
    manageScene(container, ['#destination', '#destinationPresentation'], function (ready) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color('#2DB37B');

        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        camera.position.set(0, 0, 8);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
        renderer.transmissionResolutionScale = 0.75;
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
        const panelOrder = ['AudioPlayer', 'Library', 'ProjectOverview', 'Technologies'];
        const panels = [];

        const rotationAxis = new THREE.Vector3(0, 1, 0);

        let compositionBounds = null;

        let rotation = 0;
        let progress = 0;
        let previousWidth = 0;
        let previousHeight = 0;

        let discShadow;
        let shadowDepth = 0;

        const shadowPosition = new THREE.Vector3();

        const shadowTextures = new Map();

        function getShadowTexture(rectangular) {

            if (shadowTextures.has(rectangular)) {
                return shadowTextures.get(rectangular);
            }

            const canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;

            const context = canvas.getContext('2d');

            if (rectangular) {

                context.filter = `blur(${shadowBlur}px)`;
                context.fillStyle = 'rgba(0, 0, 0, 0.8)';
                context.beginPath();
                context.roundRect(64, 64, 384, 384, 35);
                context.fill();

            } else {

                const gradient = context.createRadialGradient(
                    256, 256, 0, 256, 256, 256
                );

                gradient.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
                gradient.addColorStop(0.55, 'rgba(0, 0, 0, 0.7)');
                gradient.addColorStop(0.78, 'rgba(0, 0, 0, 0.35)');
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

                context.fillStyle = gradient;
                context.fillRect(0, 0, 512, 512);

            }

            const texture = new THREE.CanvasTexture(canvas);
            shadowTextures.set(rectangular, texture);
            return texture;

        }

        function createShadow(object, rectangular = false) {

            const texture = getShadowTexture(rectangular);
            object.updateWorldMatrix(true, true);
            const size = new THREE.Box3().setFromObject(object)
                .getSize(new THREE.Vector3());

            const material = new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                opacity: shadowOpacity,
                depthWrite: false,
                toneMapped: false
            });

            const shadow = new THREE.Mesh(
                new THREE.PlaneGeometry(Math.max(0.01, size.x) * shadowSize, Math.max(0.01, size.y) * shadowSize),
                material
            );

            shadow.renderOrder = -1;
            scene.add(shadow);

            return shadow;

        }

        function updateShadow(shadow, object, appearance = 1) {

            object.getWorldPosition(shadowPosition);

            shadow.position.set(
                shadowPosition.x + shadowOffsetX,
                shadowPosition.y + shadowOffsetY,
                shadowDepth
            );

            shadow.visible = object.visible && appearance > 0.001;
            shadow.scale.setScalar(Math.max(0.001, appearance));
            shadow.material.opacity = shadowOpacity * appearance;

        }

        const loader = new GLTFLoader();

        loader.load('../asset/models/vinyl.glb', function (gltf) {

            const model = gltf.scene;

            layout.add(model);

            const vinyl = model.getObjectByName('Vinyl');
            if (!vinyl) {
                console.error('Objet Vinyl introuvable dans vinyl.glb.');
                model.traverse(child => { if (child.isMesh) console.log(child.name); });
                return;
            }

            scene.updateMatrixWorld(true);

            const vinylBox = new THREE.Box3().setFromObject(vinyl);
            const vinylCenter = vinylBox.getCenter(new THREE.Vector3());
            const vinylSize = vinylBox.getSize(new THREE.Vector3());

            layout.add(disc);
            disc.position.copy(vinylCenter);
            disc.attach(vinyl);

            panelOrder.forEach(function (name) {
                const glass = model.getObjectByName(name + '_Glass');
                const text = model.getObjectByName(name + '_Text');

                if (!glass || !text) {
                    if (glass) glass.visible = false;
                    if (text) text.visible = false;
                    console.warn('Panneau ignoré : ' + name);
                    return;
                }

                scene.updateMatrixWorld(true);
                const position = new THREE.Box3().setFromObject(glass).getCenter(new THREE.Vector3());
                const group = new THREE.Group();
                layout.add(group);
                group.position.copy(position);
                group.attach(glass);
                group.attach(text);
                panels.push({ group, position, shadow: null });
            });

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

            shadowDepth = compositionBounds.min.z - shadowGap;

            discShadow = createShadow(disc);
            panels.forEach(function (panel) {
                panel.shadow = createShadow(panel.group, true);
                panel.group.visible = false;
                panel.shadow.visible = false;
            });

            updateShadow(discShadow, disc);
            resize(true);
            update();
            rotation = progress * Math.PI * 2 * numberOfTurns;
            ready();

            console.log('Vinyle et panneaux chargés !');

        }, undefined, function (error) {

            console.error(error);

        });

        function resize(force = false) {

            const width = container.clientWidth;
            const height = container.clientHeight;

            if (width === 0 || height === 0) return;
            if (!force && width === previousWidth && height === previousHeight) return;
            previousWidth = width;
            previousHeight = height;

            camera.aspect = width / height;

            let distance = 8 / Math.min(1, camera.aspect);

            if (compositionBounds) {

                const x = Math.max(
                    Math.abs(compositionBounds.min.x),
                    Math.abs(compositionBounds.max.x)
                );

                const y = Math.max(
                    Math.abs(compositionBounds.min.y),
                    Math.abs(compositionBounds.max.y)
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

        function update() {
            const top = presentation.getBoundingClientRect().top;
            const distance = presentation.offsetHeight - vinylScene.offsetHeight;
            progress = Math.max(0, Math.min(1, -top / Math.max(1, distance)));
        }

        function render(delta) {
            const targetRotation = progress * Math.PI * 2 * numberOfTurns;
            rotation += (targetRotation - rotation) * (1 - Math.pow(0.92, delta * 60));
            disc.quaternion.setFromAxisAngle(rotationAxis, rotation);

            updateShadow(discShadow, disc);

            const duration = Math.min(appearanceDuration, (0.95 - firstAppearance) / Math.max(1, panels.length));

            panels.forEach(function (panel, index) {
                const start = firstAppearance + index * duration;
                const end = start + duration;
                const appearance = THREE.MathUtils.smoothstep(progress, start, end);

                panel.group.visible = progress >= start;
                panel.group.scale.setScalar(Math.max(0.001, appearance));
                panel.group.position.copy(disc.position);
                panel.group.position.lerp(panel.position, appearance);

                updateShadow(panel.shadow, panel.group, appearance);
            });

            controls.update(delta);
            renderer.render(scene, camera);
        }

        resize();
        return { resize, update, render };
    });
}
