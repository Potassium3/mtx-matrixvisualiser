let width = window.innerWidth;
let height = window.innerHeight;
const canvas = document.getElementById("view-canvas");
const context = canvas.getContext("2d");

let sintable = [];
for (let i=0; i<360; i++) {
    sintable.push(Math.sin(i*(3.1416*2)/360))
}
console.log(sintable);

function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    showAllFromControls();
}

function quicksin(x) {
    return sintable[Math.floor(mod(x, 360))]
}

function quickcos(x) {
    return sintable[Math.floor(mod((x+90), 360))]
}

function quickatan(x) {
    return Math.atan(x)/(2*3.1416)*360;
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

function subtractvector(v, v2) {
    return [v[0]-v2[0], v[1]-v2[1]]
}

function convert3D2D(x, y, z, rot, ele) {
    let zvector = [0, -quicksin(ele)]
    let xvector = [quickcos(rot), quicksin(rot)*quickcos(ele)]
    let yvector = [-quicksin(rot), quickcos(rot)*quickcos(ele)]
    let projectedx = multiplyvector(xvector, x);
    let projectedy = multiplyvector(yvector, y);
    let projectedz = multiplyvector(zvector, z);
    let projected = addvector(addvector(projectedx, projectedy), projectedz);
    return projected;
}

function drawPolygon(arr, rgb) {
    context.beginPath();
    let i = 0;
    for (let item of arr) {
        let coords = [
            item[0]+width/2, 
            item[1]+height/2
        ]
        if (i == 0) {
            context.moveTo(coords[0], coords[1]);
        } else {
            context.lineTo(coords[0], coords[1]);
        }
        i++;
    }
    context.closePath();
    context.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    context.fill();
}

function clearBlocks() {
    context.clearRect(0, 0, width, height);
}

function show2DBlock(x, y, xw, yw, rgb) {

}

function show3DPoint(rot, ele, x, y, z, rgb) {
    let point2D = convert3D2D(x, y, z, rot, ele);
    let pointShape = [[-4, -4], [0, -5], [4, -4], [5, 0], [4, 4], [0, 5], [-4, 4], [-5, 0]]; // Square 6px wide
    let polygon = [];
    for (let pointShapePoint of pointShape) {
        polygon.push(addvector(point2D, pointShapePoint));
    }
    drawPolygon(polygon, rgb);
}

function show3DLine(rot, ele, x, y, z, xw, yw, zw, rgb) {
    let point1 = convert3D2D(x, y, z, rot, ele);
    let point2 = convert3D2D(x+xw, y+yw, z+zw, rot, ele);
    show3DPoint(rot, ele, x, y, z, rgb);
    show3DPoint(rot, ele, x+xw, y+yw, z+zw, rgb);

    let vector2D = subtractvector(point2, point1); // Vector of 2D line
    let angle2D = quickatan(vector2D[1]/vector2D[0]); // Gradient
    const thicknessScalar = 2;
    let thicknessVector = [thicknessScalar*quickcos(angle2D+90), thicknessScalar*quicksin(angle2D+90)]

    let polygon = [point1, addvector(point1, thicknessVector), addvector(point2, thicknessVector), point2];
    console.log(polygon);
    drawPolygon(polygon, rgb);
}

function show3DBlock(rot, ele, x, y, z, xw, yw, zw, rgb) {
    // Point (0D)
    if (xw == 0 && yw == 0 && zw == 0) {
        show3DPoint(rot, ele, x, y, z, rgb);
        return;
    }

    // Line (1D)
    if ((xw == 0 && yw == 0) || (xw == 0 && zw == 0) || (yw == 0 && zw == 0)) {
        // Line (1D)
        show3DLine(rot, ele, x, y, z, xw, yw, zw, rgb);
        return;
    }

    // Block (3D) (2D plane drawn as block)

    let xr = mod(rot, 360) < 180;
    let yr = mod(rot, 360) < 90 || mod(rot, 360) >= 270;
    let zr = mod(ele, 360) < 90 || mod(ele, 360) >= 270;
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

function showAllFromControls() {
    clearBlocks();
    let blocks = [];

    // Axis elements
    blocks = [
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 0, zw: 300,
            bg: [20, 80, 255],
        },
        {
            x: 0, y: 0, z: 0,
            xw: 300, yw: 0, zw: 0,
            bg: [255, 20, 20],
        },
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 300, zw: 0,
            bg: [0, 220, 20],
        }
    ]

    show3DBlocksOrder(blocks, xr, yr);


    show3DBlock(xr, yr, 100, 100, 100, 0, 0, 0, [255, 45, 0]);
}

let xr=20, yr=30; // Global

resizeCanvas();
showAllFromControls();

// Mouse movements
let mouseDown = false;
let initialX;
let initialY;
let currentX;
let currentY;
let initialXR;
let initialYR;
const dragAmplify = 0.4;

function limitEle(ele) {
    return Math.min(170, Math.max(10, ele));
}

function moveMouse(e) {
    e = e || window.event;
    currentX = e.clientX;
    currentY = e.clientY;
    xr = initialXR-dragAmplify*(currentX - initialX);
    yr = initialYR-dragAmplify*(currentY - initialY);
    yr = limitEle(yr);
    // Show transformation
    showAllFromControls();
}

function upMouse(e) {
    e = e || window.event;
    document.onpointermove = null;
    document.onpointerup = null;
    yr = limitEle(yr);
    showAllFromControls();
}

document.querySelector(".view").addEventListener("pointerdown", function(e) {
    e = e || window.event;
    initialX = e.clientX;
    initialY = e.clientY;
    currentX = initialX;
    currentY = initialY;
    initialXR = xr;
    initialYR = yr;
    document.onpointermove = moveMouse;
    document.onpointerup = upMouse;
})

canvas.addEventListener("resize", resizeCanvas);