let width = window.innerWidth;
let height = window.innerHeight;
const canvas = document.getElementById("view-canvas");
const context = canvas.getContext("2d");

let sintable = [];
for (let i=0; i<360; i++) {
    sintable.push(Math.sin(i*(3.1416*2)/360))
}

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

function quickatan(y, x) {
    if (x == 0) {
        return 90;
    }
    return Math.atan(y/x)/(2*3.1416)*360;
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
    let zvector = [0, -quicksin(ele)];
    let xvector = [-quicksin(rot), quickcos(rot)*quickcos(ele)];
    let yvector = [quickcos(rot), quicksin(rot)*quickcos(ele)];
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

function drawText(pos, txt) {
    context.font = "20px Arial";
    context.fillStyle = "black";
    const adjustTransform = [6, 7]; // Visual adjustment to text around point
    context.fillText(
        txt,
        pos[0]+adjustTransform[0]+width/2,
        pos[1]+adjustTransform[1]+height/2
    );
}

function clearBlocks() {
    context.clearRect(0, 0, width, height);
}

function show2DBlock(x, y, xw, yw, rgb) {

}

function show3DPoint(rot, ele, x, y, z, rgb, txt) {
    let point2D = convert3D2D(x, y, z, rot, ele);
    let pointShape = [[-4, -4], [4, -4], [4, 4], [-4, 4]]; // Square
    let polygon = [];
    for (let pointShapePoint of pointShape) {
        polygon.push(addvector(point2D, pointShapePoint));
    }
    drawPolygon(polygon, rgb);
    drawText(point2D, txt);
}

function show3DLine(rot, ele, x, y, z, xw, yw, zw, rgb) {
    let point1 = convert3D2D(x, y, z, rot, ele);
    let point2 = convert3D2D(x+xw, y+yw, z+zw, rot, ele);

    let vector2D = subtractvector(point2, point1); // Vector of 2D line
    let angle2D = quickatan(vector2D[1], vector2D[0]); // Gradient
    const thicknessScalar = 2;
    let thicknessVector = [thicknessScalar*quickcos(angle2D+90), thicknessScalar*quicksin(angle2D+90)]

    let polygon = [
        subtractvector(point1, thicknessVector),
        addvector(point1, thicknessVector),
        addvector(point2, thicknessVector),
        subtractvector(point2, thicknessVector)
    ]
    drawPolygon(polygon, rgb);
}

function show3DBlock(rot, ele, x, y, z, xw, yw, zw, rgb, txt, render) {
    // Point (0D)
    if (xw == 0 && yw == 0 && zw == 0) {
        show3DPoint(rot, ele, x, y, z, rgb, txt);
        return;
    }

    // Line (1D)
    if ((xw == 0 && yw == 0) || (xw == 0 && zw == 0) || (yw == 0 && zw == 0) || render == "line") {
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

function transformPoint(point) {
    let matrix = [
        [document.getElementById("m00").value, document.getElementById("m01").value, document.getElementById("m02").value],
        [document.getElementById("m10").value, document.getElementById("m11").value, document.getElementById("m12").value],
        [document.getElementById("m20").value, document.getElementById("m21").value, document.getElementById("m22").value]
    ]
    let morph = document.getElementById("morph").value;

    return [
        (point[0]*matrix[0][0] + point[1]*matrix[1][0] + point[2]*matrix[2][0])*morph + point[0]*(1-morph),
        (point[0]*matrix[0][1] + point[1]*matrix[1][1] + point[2]*matrix[2][1])*morph + point[1]*(1-morph),
        (point[0]*matrix[0][2] + point[1]*matrix[1][2] + point[2]*matrix[2][2])*morph + point[2]*(1-morph),
    ]
}

function transformLine(line) {
    let start = [line.x, line.y, line.z];
    let end = [line.x+line.xw, line.y+line.yw, line.z+line.zw];
    start = transformPoint(start);
    end = transformPoint(end);
    let newLine = {};
    newLine.x = start[0]; newLine.y = start[1]; newLine.z = start[2];
    newLine.xw = end[0]-start[0]; newLine.yw = end[1]-start[1]; newLine.zw = end[2]-start[2];
    newLine.render = "line";
    return newLine;
}

function show3DBlocksOrder(blocks, rot, ele) {
    let comparator;

    for (let block of blocks) {
        let label = block.txt ? block.txt : "";
        show3DBlock(rot, ele, block.x, block.y, block.z, block.xw, block.yw, block.zw, block.bg, label, block.render);
    }
}

function showAllFromControls() {
    if (yr == 0) { // 2D
        const non2D = ["02", "12", "22", "21", "20"];
        const vals = [0, 0, 1, 0, 0];
        document.getElementById("error").innerText = "";
        let i=0;
        for (let non of non2D) {
            let elem = document.getElementById(`m${non}`);
            elem.style.color = "#dddddd";
            if (elem.value != vals[i]) {
                document.getElementById("error").innerText = "3x3 matrix not allowed in 2D mode";
            }
            i++;
        }
    } else { // 3D
        document.getElementById("error").innerText = "";
        const non2D = ["02", "12", "22", "21", "20"];
        for (let non of non2D) {
            document.getElementById(`m${non}`).style.color = "#000000";
        }
    }
    clearBlocks();
    const unitCubeColor = [100, 100, 100];
    let unitCube = [
        // Unit cube:
        // * 3 lines from origin
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 100, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 0, z: 0,
            xw: 100, yw: 0, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 0, zw: 100,
            bg: unitCubeColor,
            render: "line",
        },
        // * 6 lines from each unit position vector
        {
            x: 100, y: 0, z: 0,
            xw: 0, yw: 100, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 100, y: 0, z: 0,
            xw: 0, yw: 0, zw: 100,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 0, z: 100,
            xw: 100, yw: 0, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 0, z: 100,
            xw: 0, yw: 100, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 100, z: 0,
            xw: 0, yw: 0, zw: 100,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 100, z: 0,
            xw: 100, yw: 0, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        // * 3 lines from the position vector of the sum of all unit vectors
        {
            x: 100, y: 0, z: 100,
            xw: 0, yw: 100, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 100, y: 100, z: 0,
            xw: 0, yw: 0, zw: 100,
            bg: unitCubeColor,
            render: "line",
        },
        {
            x: 0, y: 100, z: 100,
            xw: 100, yw: 0, zw: 0,
            bg: unitCubeColor,
            render: "line",
        },
    ]

    let blocks = [
        // Axis lines
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 0, zw: 300,
            bg: [20, 80, 255],
            render: "line",
        },
        {
            x: 0, y: 0, z: 0,
            xw: 300, yw: 0, zw: 0,
            bg: [255, 20, 20],
            render: "line",
        },
        {
            x: 0, y: 0, z: 0,
            xw: 0, yw: 300, zw: 0,
            bg: [0, 220, 20],
            render: "line",
        },
        // Axis labels
        {
            x: 0, y: 0, z: 300,
            xw: 0, yw: 0, zw: 0,
            bg: [20, 80, 255],
            txt: "Z",
        },
        {
            x: 300, y: 0, z: 0,
            xw: 0, yw: 0, zw: 0,
            bg: [255, 20, 20],
            txt: "X",
        },
        {
            x: 0, y: 300, z: 0,
            xw: 0, yw: 0, zw: 0,
            bg: [0, 220, 20],
            txt: "Y",
        },
    ]
    for (let line of unitCube) {
        blocks.push(line); // Normal line

        let newLine = transformLine(line);
        newLine.bg = [0, 0, 0];
        blocks.push(newLine); // Transformed line
    }
    show3DBlocksOrder(blocks, xr, yr);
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
    return Math.min(90, Math.max(0, ele));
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

// Buttons
document.getElementById("button-2").addEventListener("click", function () {
    xr = 270;
    yr = 0;
    showAllFromControls();
});
document.getElementById("button-3").addEventListener("click", function () {
    xr = 330;
    yr = 70;
    showAllFromControls();
});
document.getElementById("button-iso").addEventListener("click", function () {
    xr = 315;
    yr = 55;
    showAllFromControls();
});

document.querySelectorAll(".matrix *").forEach(function(elem) {
    elem.addEventListener("input", function () {
        showAllFromControls();
    })
})

document.getElementById("morph").addEventListener("input", showAllFromControls);