const width = window.innerWidth;
const height = window.innerHeight;

let sintable = [];
for (let i=0; i<360; i++) {
    sintable.push(Math.sin(i*(3.14159*2)/360))
}
console.log(sintable);

function quicksin(x) {
    return sintable[Math.floor(mod(x, 360))]
}

function quickcos(x) {
    return sintable[Math.floor(mod((x+90), 360))]
}

function mod(x, n) {
    if (x<0) {
        return n-((-x)%n); // Copes with negative numbers
    } else {
        return x%n;
    }
}

function multiplyvector(v, m) {
    return [v[0]*m, v[1]*m]
}

function addvector(v, v2) {
    return [v[0]+v2[0], v[1]+v2[1]]
}

function convert3D2D(x, y, z, rot, ele) {
    let zvector = [0, quicksin(ele)]
    let xvector = [quickcos(rot), quicksin(rot)*quickcos(ele)]
    let yvector = [-quicksin(rot), quickcos(rot)*quickcos(ele)]
    let projectedx = multiplyvector(xvector, x);
    let projectedy = multiplyvector(yvector, y);
    let projectedz = multiplyvector(zvector, z);
    let projected = addvector(addvector(projectedx, projectedy), projectedz);
    return projected;
}

function drawPolygon(arr, rgb) {
    let game = document.querySelector(".view");
    let clipPath = ""
    for (let item of arr) {
        clipPath += `${item[0]+width/2}px ${item[1]+height/2}px,`
    }
    clipPath = clipPath.slice(0, -1);
    game.innerHTML += `<div style="clip-path: polygon(${clipPath}); background-color: rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]});"></div>`
}

function clearBlocks() {
    let game = document.querySelector(".view");
    game.innerHTML = "View";
}

function show2DBlock(x, y, xw, yw, rgb) {

}

function show3DBlock(rot, ele, x, y, zin, xw, yw, zw, rgb) {
    let z = -zin; // Flip z coordinate as it points downwards and should be up

    let xr = mod(rot, 360) < 180;
    let yr = mod(rot, 360) < 90 || mod(rot, 360) >= 270;
    let zr = mod(ele, 360) >= 90 && mod(ele, 360) < 270;
    if (mod(ele, 360) >= 180) {
        xr = !xr;
        yr = !yr;
    }
    // Draw x face
    if (!xr) {
        drawPolygon([
            convert3D2D(x, y,    z,    rot, ele),
            convert3D2D(x, y+yw, z,    rot, ele),
            convert3D2D(x, y+yw, z+zw, rot, ele),
            convert3D2D(x, y,    z+zw, rot, ele),
        ], [rgb[0]*0.9, rgb[1]*0.9, rgb[2]*0.9]);
    } else {
        drawPolygon([
            convert3D2D(x+xw, y,    z,    rot, ele),
            convert3D2D(x+xw, y+yw, z,    rot, ele),
            convert3D2D(x+xw, y+yw, z+zw, rot, ele),
            convert3D2D(x+xw, y,    z+zw, rot, ele),
        ], [rgb[0]*0.9, rgb[1]*0.9, rgb[2]*0.9]);
    }
    // Draw y face
    if (!yr) {
        drawPolygon([
            convert3D2D(x,    y, z,    rot, ele),
            convert3D2D(x+xw, y, z,    rot, ele),
            convert3D2D(x+xw, y, z+zw, rot, ele),
            convert3D2D(x,    y, z+zw, rot, ele),
        ], [rgb[0]*0.7, rgb[1]*0.7, rgb[2]*0.7]);
    } else {
        drawPolygon([
            convert3D2D(x,    y+yw, z,    rot, ele),
            convert3D2D(x+xw, y+yw, z,    rot, ele),
            convert3D2D(x+xw, y+yw, z+zw, rot, ele),
            convert3D2D(x,    y+yw, z+zw, rot, ele),
        ], [rgb[0]*0.7, rgb[1]*0.7, rgb[2]*0.7]);
    }
    // Draw z face
    if (!zr) {
        drawPolygon([
            convert3D2D(x,    y,    z, rot, ele),
            convert3D2D(x+xw, y,    z, rot, ele),
            convert3D2D(x+xw, y+yw, z, rot, ele),
            convert3D2D(x,    y+yw, z, rot, ele),
        ], [rgb[0], rgb[1], rgb[2]]);
    } else {
        drawPolygon([
            convert3D2D(x,    y,    z+zw, rot, ele),
            convert3D2D(x+xw, y,    z+zw, rot, ele),
            convert3D2D(x+xw, y+yw, z+zw, rot, ele),
            convert3D2D(x,    y+yw, z+zw, rot, ele),
        ], [rgb[0], rgb[1], rgb[2]]);
    }
}

function show3DBlocksOrder(blocks, rot, ele) {
    for (let block of blocks) {
        show3DBlock(rot, ele, block.x, block.y, block.z, block.xw, block.yw, block.zw, block.bg);
    }
}

let xr=20, yr=30;

function showAllFromControls(xr, yr) {
    clearBlocks();
    let blocks = [];

    // Axis elements
    blocks = [
        {
            x: 0, y: 0, z: 0,
            xw: 10, yw: 10, zw: 300,
            bg: [200, 200, 200],
        },
        {
            x: 10, y: 0, z: 0,
            xw: 290, yw: 10, zw: 10,
            bg: [200, 200, 200],
        },
        {
            x: 0, y: 10, z: 0,
            xw: 10, yw: 290, zw: 10,
            bg: [200, 200, 200],
        }
    ]

    show3DBlocksOrder(blocks, xr, yr);


    show3DBlock(xr, yr, 100, 100, 100, 4, 4, 4, [255, 45, 0]);
}

showAllFromControls(xr, yr);

// Mouse movements

let mouseDown = false;
let initialX;
let initialY;
let currentX;
let currentY;
const dragAmplify = 0.4;

function limitEle(ele) {
    return Math.min(170, Math.max(10, ele));
}

function moveMouse(e) {
    e = e || window.event;
    currentX = e.clientX;
    currentY = e.clientY;
    let tempXR = xr-dragAmplify*(currentX - initialX);
    let tempYR = yr-dragAmplify*(currentY - initialY);
    tempYR = limitEle(tempYR);
    // Show transformation
    showAllFromControls(tempXR, tempYR);
}

function upMouse(e) {
    e = e || window.event;
    document.onpointermove = null;
    document.onpointerup = null;
    xr -= dragAmplify*(currentX - initialX);
    yr -= dragAmplify*(currentY - initialY);
    yr = limitEle(yr);
    showAllFromControls(xr, yr);
}

document.querySelector(".view").addEventListener("pointerdown", function(e) {
    e = e || window.event;
    initialX = e.clientX;
    initialY = e.clientY;
    currentX = initialX;
    currentY = initialY;
    document.onpointermove = moveMouse;
    document.onpointerup = upMouse;
})