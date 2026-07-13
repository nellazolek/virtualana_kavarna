import './main.scss';
import * as THREE from 'three';
import gsap from "gsap";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const isMobile = window.innerWidth <= 768;
const introScreen = document.querySelector("#intro-screen");
const enterBtn = document.querySelector("#enter-btn");
enterBtn.addEventListener("click",()=>{

    gsap.to(introScreen,{

        opacity:0,
        duration:1,

        onComplete(){

            introScreen.remove();

        }

    });

});

const canvas= document.querySelector("#experience-canvas");
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

const raycasterObjects = [];
let currentIntersects = [];
let kavomatButton = null;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

const coffeePopup = document.querySelector(".coffee-popup");
const popupOverlay = document.querySelector(".popup-overlay");
const popupClose = document.querySelector(".popup-close");
const muteButton = document.querySelector("#mute-button");
const muteIcon = document.querySelector("#mute-icon");

let muted = false;

const coffeeNames = [
    "kenya",
    "ethiopia",
    "colombia",
    "guatemala",
    "brazilpng",
    "sumatra",
];

function getCoffeeName(objectName) {
    return coffeeNames.find(name => objectName.includes(name));
}

const coffeeData = {
    kenya: {
        title: "Kenya AA",
        origin: "SINGLE ORIGIN",
        country: "Kenya",
        roast: "Srednja",
        image: "/images/coffee6.webp",
        strength: "/images/jakost_kenya.png",
        description: "Kenya AA je znana po živahni kislini, polnem telesu in bogatih sadnih notah. V okusu prevladujejo črni ribez, citrusi in rdeče jagodičevje z dolgim, sladkim pookusom."
    },

    ethiopia: {
        title: "Ethiopia",
        origin: "SINGLE ORIGIN",
        country: "Etiopija",
        roast: "Srednja",
        image: "/images/coffee2.webp",
        strength: "/images/jakost_ethiopia.png",
        description: "Etiopija velja za zibelko kave. Navdušuje z nežnimi cvetličnimi aromami,citrusi in notami breskve ter jasmina. Lahkotna in elegantna skodelica."
    },

    colombia: {
        title: "Colombia",
        origin: "SINGLE ORIGIN",
        country: "Kolumbija",
        roast: "Srednja",
        image: "/images/coffee3.webp",
        strength: "/images/jakost_colombia.png",
        description: "Kolumbijska kava je uravnotežena, gladka in prijetno sladka. Odlikujejo jo note karamele, mlečne čokolade in rdečega sadja z nežno kislino."
    },

    guatemala: {
        title: "Guatemala",
        origin: "SINGLE ORIGIN",
        country: "Gvatemala",
        roast: "Temnejša",
        image: "/images/coffee4.webp",
        strength: "/images/jakost_guatemala.png",
        description: "Gvatemalska kava ponuja bogato telo in kompleksne okuse. V njej se prepletajo temna čokolada, karamela, oreščki in rahla sadna svežina."
    },

    brazilpng: {
        title: "Brazil",
        origin: "SINGLE ORIGIN",
        country: "Brazilija",
        roast: "Temnejša",
        image: "/images/coffee1.webp",
        strength: "/images/jakost_brazil.png",
        description: "Brazilska kava je mehka, sladka in zelo uravnotežena. Prevladujejo note mlečne čokolade, praženih oreščkov in karamele z nizko kislino."
    },

    sumatra: {
        title: "Sumatra",
        origin: "SINGLE ORIGIN",
        country: "Indonezija",
        roast: "Temna",
        image: "/images/coffee5.webp",
        strength: "/images/jakost_sumatra.png",
        description: "Sumatra je intenzivna in polnega telesa z značilnim zemeljskim karakterjem. Odlikujejo jo note temne čokolade, cedre, začimb in dolg, bogat pookus."
    }
};




// loaders
const textureLoader = new THREE.TextureLoader();

//model loaders
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath( '/draco/' );

const loader = new GLTFLoader();
loader.setDRACOLoader( dracoLoader );

const coffeeSound = new Audio("/video/coffee_zvok.mov");
coffeeSound.volume = 0.6;

const ambientMusic = new Audio("/video/ambient.ogg");
ambientMusic.volume = 0.6;
ambientMusic.loop = true;

let ambientStarted = false;

muteButton.addEventListener("click", () => {
    muted = !muted;

    ambientMusic.muted = muted;
    coffeeSound.muted = muted;

    muteIcon.src = muted ? "/textures/mute.png" : "/textures/glasba.png";
    muteIcon.alt = muted ? "Sound off" : "Sound on";
});


const environmentMap = new THREE.CubeTextureLoader()
    .setPath( '/textures/skybox/' )
    .load( [
        'px.webp',
        'nx.webp',
        'py.webp',
        'ny.webp',
        'pz.webp',
        'nz.webp'
    ] );



const textureMap ={
    omara: "/textures/omara.webp",
    brazilpng: "/textures/brazil.webp",
    colombia: "/textures/colombia.webp",
    ethiopia: "/textures/ethiopia.webp",
    guatemala: "/textures/guatemala.webp",
    kenya: "/textures/kenya.webp",
    kozarec_kavomat: "/textures/kozarec_kavomat.webp",
    mizica: "/textures/mizica.webp",
    ozadje: "/textures/ozadje.webp",
    roza: "/textures/roza.webp",
    stena: "/textures/stena.webp",
    sumatra: "/textures/sumatra.webp",
    vzglavnik: "/textures/vzglavnik.webp",
    zlato: "/textures/zlato.webp",
  
}
const loadedTextures = {};

Object.entries(textureMap).forEach(([key, path]) => {
    const texture = textureLoader.load(path);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = false;
    loadedTextures[key] = texture;
    
});

window.addEventListener("mousemove", (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    pointer.x = (touch.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(touch.clientY / window.innerHeight) * 2 + 1;

    // Takoj posodobi raycaster
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(raycasterObjects);

    if (intersects.length > 0) {
        const clickedObject = intersects[0].object;

        if (clickedObject.userData.coffeeName) {
            showCoffeePopup(clickedObject.userData.coffeeName);
        }

        if (clickedObject.name.includes("omara_gumbi")) {
            coffeeSound.currentTime = 0;
            coffeeSound.play().catch(err => console.log(err));

            gsap.to(clickedObject.scale, {
                x: clickedObject.userData.initialScale.x * 0.85,
                y: clickedObject.userData.initialScale.y * 0.85,
                duration: 0.12,
                yoyo: true,
                repeat: 1,
                ease: "power2.inOut",
            });
        }
    }

    if (!ambientStarted) {
        ambientStarted = true;
        ambientMusic.play().catch(err => console.log(err));
    }
}, { passive: true });

// coffee popup
function showCoffeePopup(coffeeName) {
    const coffee = coffeeData[coffeeName];
    if (!coffee) return;

    document.querySelector(".popup-image img").src = coffee.image;
    document.querySelector(".popup-content h2").textContent = coffee.title;
    document.querySelector(".popup-origin").textContent = coffee.origin;
    document.querySelector(".popup-description").textContent = coffee.description;
    document.querySelector(".popup-info .info-item:nth-child(1) .value").textContent = coffee.roast;
    document.querySelector(".popup-info .info-item:nth-child(2) .value").textContent = coffee.country;
    document.querySelector(".popup-content img").src = coffee.strength;
    document.querySelector(".jakost").src = coffee.strength;

    popupOverlay.style.display = "block";

    gsap.to(coffeePopup, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        ease: "back.out(2)"
    });
}

function hideCoffeePopup() {
    gsap.to(coffeePopup, {
        opacity: 0,
        scale: 0,
        duration: 0.3,
        ease: "back.in(2)",
        onComplete: () => {
            popupOverlay.style.display = "none";
        },
    });
}

popupClose.addEventListener("click", hideCoffeePopup);
popupOverlay.addEventListener("click", hideCoffeePopup);

window.addEventListener("click", () => {

    if (!ambientStarted) {
        ambientStarted = true;

        ambientMusic.play()
            .then(() => console.log("Ambient se predvaja"))
            .catch(err => console.log(err));
    }
    if (currentIntersects.length > 0) {

        const clickedObject = currentIntersects[0].object;

        if (clickedObject.userData.coffeeName) {
            showCoffeePopup(clickedObject.userData.coffeeName);
        }

    //kavomat button click
if (clickedObject.name.includes("omara_gumbi")) {


    coffeeSound.currentTime = 0;
    coffeeSound.play()
        .then(() => console.log("Zvok deluje"))
        .catch((error) => console.log("Napaka pri zvoku:", error));


    gsap.to(clickedObject.scale, {
        x: clickedObject.userData.initialScale.x * 0.85,
        y: clickedObject.userData.initialScale.y * 0.85,

        duration: 0.12,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
    });
}
    }
});

const introObjects = [];
let currentHoveredObject = null;
let currentHoveredChair = null;

//model loading
loader.load('/models/kavarna.glb', (glb) => {
    glb.scene.traverse((child) => {
        if (child.isMesh) {
//stol
if (
    child.name.includes("mizica_stol_levo") ||
    child.name.includes("mizica_stol_desno")
) {
    child.userData.initialScale = child.scale.clone();
    child.userData.isChair = true;

    raycasterObjects.push(child);
}
    //stena napis luč 
Object.keys(textureMap).forEach((key) => {
    if (child.name.includes(key)) {
        child.material = new THREE.MeshBasicMaterial({
            map: loadedTextures[key],
        });

        if (child.material.map) {
            child.material.map.minFilter = THREE.LinearFilter;
        }
    }
});

// stena napis neon
if (child.name.includes("napis")) {
    child.material = new THREE.MeshStandardMaterial({
        map: child.material.map,
        emissiveMap: child.material.map,
        emissive: new THREE.Color(0xfcd360),
        emissiveIntensity: 5,
        toneMapped: false,
    });

    const neonLight = new THREE.PointLight(0xfcd360, 3, 3);
    neonLight.position.copy(child.position);
    neonLight.position.z += 0.08;
    scene.add(neonLight);
}
        //kavomat button
if (child.name.includes("omara_gumbi")) {
    kavomatButton = child;
    kavomatButton.userData.initialScale = child.scale.clone();
    raycasterObjects.push(child);
}
if (
    child.name.includes("vzglavnik") ||
    child.name.includes("kozarec_kavomat")
) {
    introObjects.push(child);

    child.userData.initialScale = child.scale.clone();
    child.scale.set(0, 0, 0);
}
//animacija kave
const coffeeName = getCoffeeName(child.name);

if (coffeeName) {
    child.userData.initialPosition = child.position.clone();
    child.userData.coffeeName = coffeeName;
    raycasterObjects.push(child);
}

            Object.keys(textureMap).forEach((key) => {
                if (child.name.includes(key)) {
                    child.material = new THREE.MeshBasicMaterial({
                        map: loadedTextures[key],
                    });

                    if (child.material.map) {
                        child.material.map.minFilter = THREE.LinearFilter;
                    }
                }
            });

            if (child.name.includes('kozarec')) {
                child.material = new THREE.MeshPhysicalMaterial({
                    color: 0xf0af0c,
                    transmission: 1,
                    opacity:1,
                    metalness: 0,
                    roughness: 0.1,
                    ior: 1.5,
                    thickness: 0.05,
                    specularIntensity: 1,
                    envMap: environmentMap,
                    envMapIntensity: 1,
                    transparent: true,
                });
            }
        }
    });

    scene.add(glb.scene);
 //animacija kozarec in vzglavnikov   
    introObjects.forEach((object, index) => {
    gsap.to(object.scale, {
        x: object.userData.initialScale.x,
        y: object.userData.initialScale.y,
        z: object.userData.initialScale.z,
        duration: 1,
        delay: index * 0.6,
        ease: "back.out(2)"
    });
});
});


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 
    35, 
    sizes.width / sizes.height, 0.1, 1000 );

if (isMobile) {
    camera.position.set(12, 7, -9);
} else {
    camera.position.set(
        9.916682432059103,
        5.701549052469602,
        -6.888252547456048
    );
}scene.background = new THREE.Color("#fcf4ee");

const renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true});
renderer.setSize( sizes.width, sizes.height );
renderer.setPixelRatio( Math.min( window.devicePixelRatio, 2 ) );


const controls = new OrbitControls( camera, renderer.domElement );
controls.enableDamping = true;
controls.dampingFactor = 0.05;  
controls.minDistance = 2;
controls.maxDistance = 15;
controls.minPolarAngle = 0;
controls.maxPolarAngle = Math.PI / 2;

if (isMobile) {
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.6;
    controls.panSpeed = 0.3;
}


controls.target.set(-0.04451427016691359, 1.992258015338971, -0.26919808674082935);
controls.update();
if (isMobile) {

    camera.position.set(13, 8, -10);

    controls.minDistance = 4;
    controls.maxDistance = 14;

    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.6;
    controls.panSpeed = 0.3;

    controls.update();
}
//nastavi, da je kamera omejena na 45 stopinj v eno smer glede na trenutno pozicijo
const offset = camera.position.clone().sub(controls.target);
const spherical = new THREE.Spherical().setFromVector3(offset);
const currentAzimuth = spherical.theta;

// 45 stopinj v eno smer
controls.minAzimuthAngle = currentAzimuth;
controls.maxAzimuthAngle = currentAzimuth + Math.PI / 4;
//event listener
window.addEventListener('resize', () => {

    //update sizes
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;

    //update camera
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    //update renderer
    renderer.setSize( sizes.width, sizes.height );
    renderer.setPixelRatio( Math.min( window.devicePixelRatio, 2 ) );
}
)

const render = () => {
    controls.update();

    //console.log (camera.position);
    //console.log ("0000000");
    //console.log (controls.target);


// raycaster
raycaster.setFromCamera(pointer, camera);

currentIntersects = raycaster.intersectObjects(raycasterObjects);

if (currentIntersects.length > 0) {
    const intersectedObject = currentIntersects[0].object;

    // Hover animacija stolov
if (intersectedObject.userData.isChair) {

    {

        if (currentHoveredChair) {
            gsap.to(currentHoveredChair.scale, {
                x: currentHoveredChair.userData.initialScale.x,
                y: currentHoveredChair.userData.initialScale.y,
                z: currentHoveredChair.userData.initialScale.z,
                duration: 0.25,
            });
        }

        currentHoveredChair = intersectedObject;

        gsap.to(intersectedObject.scale, {
            x: intersectedObject.userData.initialScale.x * 1.2,
            y: intersectedObject.userData.initialScale.y * 1.2,
            z: intersectedObject.userData.initialScale.z * 1.2,
            duration: 0.25,
        });
    }
}

    document.body.style.cursor = "pointer";

    if (intersectedObject.userData.coffeeName) {
        if (currentHoveredObject !== intersectedObject) {
            if (currentHoveredObject && currentHoveredObject.userData.coffeeName) {
                gsap.to(currentHoveredObject.position, {
                    x: currentHoveredObject.userData.initialPosition.x,
                    duration: 0.3,
                    ease: "power2.out",
                });
            }

            currentHoveredObject = intersectedObject;

            gsap.to(intersectedObject.position, {
                x: intersectedObject.userData.initialPosition.x + 0.15,
                duration: 0.3,
                ease: "power2.out",
            });
        }
    }
} else {
    document.body.style.cursor = "default";

    if (currentHoveredObject && currentHoveredObject.userData.coffeeName) {
        gsap.to(currentHoveredObject.position, {
            x: currentHoveredObject.userData.initialPosition.x,
            duration: 0.3,
            ease: "power2.out",
        });
    }

    currentHoveredObject = null;
    if (currentHoveredChair) {

    gsap.to(currentHoveredChair.scale, {
        x: currentHoveredChair.userData.initialScale.x,
        y: currentHoveredChair.userData.initialScale.y,
        z: currentHoveredChair.userData.initialScale.z,
        duration: 0.25,
    });

}
}


renderer.render(scene, camera);

window.requestAnimationFrame(render);
};

  render()