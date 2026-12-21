// A cross-browser requestAnimationFrame
// See https://hacks.mozilla.org/2011/08/animating-with-javascript-from-setinterval-to-requestanimationframe/
var requestAnimFrame = (function () {
    return window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        function (callback) {
            window.setTimeout(callback, 1000 / 60);
        };
})();

function getShader(gl, id) {
    var shaderScript = document.getElementById(id);
    if (!shaderScript) return null;

    var str = "";
    var k = shaderScript.firstChild;
    while (k) {
        if (k.nodeType == 3) str += k.textContent;
        k = k.nextSibling;
    }

    var shader;
    if (shaderScript.type == "x-shader/x-fragment") shader = gl.createShader(gl.FRAGMENT_SHADER);
    else if (shaderScript.type == "x-shader/x-vertex") shader = gl.createShader(gl.VERTEX_SHADER);
    else return null;

    gl.shaderSource(shader, str);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        alert(gl.getShaderInfoLog(shader));
        return null;
    }

    return shader;
}

function getObjShaders(obj_ind) {
    var fragmentShader = getShader(gl, obj_ind + "-shader-fs");
    var vertexShader = getShader(gl, obj_ind + "-shader-vs");

    var shaderProgram;
    shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);

    if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) alert("Could not initialise shaders for " + obj_ind);

    return shaderProgram;
}

function getSphereBuffersData(vcount) {
    vcount = vcount || 30;
    var result = {
        vertices: [],
        normals: [],
        texture_coords: [],
        indexes: []
    };

    var latNumber;
    var longNumber;
    for (latNumber = 0; latNumber <= vcount; latNumber++) {
        var theta = latNumber * Math.PI / vcount;
        var sinTheta = Math.sin(theta);
        var cosTheta = Math.cos(theta);
        var v = 1 - (latNumber / vcount);

        for (longNumber = 0; longNumber <= vcount; longNumber++) {
            var phi = longNumber * 2 * Math.PI / vcount;
            var sinPhi = Math.sin(phi);
            var cosPhi = Math.cos(phi);

            var x = cosPhi * sinTheta;
            var y = cosTheta;
            var z = sinPhi * sinTheta;
            var u = 1 - (longNumber / vcount);

            result.normals.push(x);
            result.normals.push(y);
            result.normals.push(z);
            result.texture_coords.push(u);
            result.texture_coords.push(v);
            result.vertices.push(x);
            result.vertices.push(y);
            result.vertices.push(z);
        }
    }
    for (latNumber = 0; latNumber < vcount; latNumber++)
        for (longNumber = 0; longNumber < vcount; longNumber++) {
            var first = (latNumber * (vcount + 1)) + longNumber;
            var second = first + vcount + 1;
            result.indexes.push(first);
            result.indexes.push(second);
            result.indexes.push(first + 1);
            result.indexes.push(second);
            result.indexes.push(second + 1);
            result.indexes.push(first + 1);
        }

    return result;
}

// Градусы в радианы.
function degToRad(degrees) {
    return degrees * Math.PI / 180;
}

// Радианы в градусы.
function radToDeg(rads) {
    return rads * 180 / Math.PI;
}

// Инициализация контекста, выполняется однократно.
function initGL() {
    var names = ["webgl2", "webgl", "experimental-webgl"];
    for (var ii = 0; ii < names.length; ++ii) {
        try {
            gl = canvas.getContext(names[ii]);
        } catch (e) { }
        if (gl) {
            gl.viewportWidth = canvas.width;
            gl.viewportHeight = canvas.height;
            break;
        }
    }
    if (!gl) alert("Извините, ваш браузер не поддерживает WebGL.");
}

function handleLoadedTexture(texture) {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture.image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);

    lastTime = Date.now();
    tick();
}

function initTexture() {
    moonTexture = gl.createTexture();
    moonTexture.image = new Image();
    moonTexture.image.onload = function () {
        handleLoadedTexture(moonTexture)
    };
    moonTexture.image.src = patch_to_current_template + "images/moon.gif";
}

// Инициализация всего окружения, выполняется однократно.
function webGLStart() {
    initGL();

    player_obj = new Player();
    player_obj.initShaders(gl);
    player_obj.initBuffers(gl);

    oxyz_obj = new Oxyz();
    oxyz_obj.initShaders(gl);
    oxyz_obj.initBuffers(gl);

    initTexture();

    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.enable(gl.DEPTH_TEST);
}

function tick() {
    requestAnimFrame(tick);
    drawScene();

    use_oxyz = show_axis.checked;

    if (moons.length == 0) {
        var moon1 = new Sphere(2, [4.0, 3.0, -15.0]);
        moon1.initShaders(gl);
        moon1.initBuffers(gl);
        moon1.setTexture(moonTexture);
        moons.push(moon1);
        moon1 = new Sphere(3, [-6.0, -7.0, -35.0]);
        moon1.initShaders(gl);
        moon1.initBuffers(gl);
        moon1.setTexture(moonTexture);
        moons.push(moon1);
        moon1 = new Sphere(1, [-4.0, 4.0, -20.0]);
        moon1.initShaders(gl);
        moon1.initBuffers(gl);
        moon1.setTexture(moonTexture);
        moons.push(moon1);
        moon1 = new Sphere(5, [0.0, 0.0, -25.0]);
        moon1.initShaders(gl);
        moon1.initBuffers(gl);
        moon1.setTexture(moonTexture);
        moons.push(moon1);
        moon1 = new Sphere(0.5, [9.0, -9.0, -40.0]);
        moon1.initShaders(gl);
        moon1.initBuffers(gl);
        moon1.setTexture(moonTexture);
        moons.push(moon1);
    }

    var currTime = Date.now();
    var dt = (currTime - lastTime) / 1000;
    lastTime = currTime;

    player_obj.update(dt);
    for (var i = 0; i < moons.length; i++) moons[i].update(dt);

    var plfr = player_obj.getVecToFront();
    var plsp = vec3.clone(player_obj.speed_vec);
    vec_dir_html.innerHTML = plfr[0].toFixed(2) + ', ' + plfr[1].toFixed(2) + ', ' + plfr[2].toFixed(2);
    vec_speed_html.innerHTML = plsp[0].toFixed(2) + ', ' + plsp[1].toFixed(2) + ', ' + plsp[2].toFixed(2);
}

// vec_a и vec_b - перпендикулярные вектора в 3-хмерном пространстве, angle - угол в градусах.
// Возвращает вектор, полученный поворотом вектора vec_a по оси вектора vec_b по часовой стрелке на угол angle.
// Полученный вектор имеет единичную длинну.
// Если vec_a и vec_b не перпендикулярны, результат не определен.
function rotate_vecs(vec_a, vec_b, angle) {

    //console.log('a: ' + vec_a[0] + ' ' + vec_a[1] + ' ' + vec_a[2]);
    //console.log('b: ' + vec_b[0] + ' ' + vec_b[1] + ' ' + vec_b[2]);
    //console.log('angle: ' + angle);

    var result = false;
    var a = vec3.clone(vec_a);
    var b = vec3.clone(vec_b);
    // Переместим значение angle в нужный промежуток.
    while (angle < 0) angle += 360;
    while (angle > 360) angle -= 360;
    // Исключаем граничные значения.
    if (angle > accuracy && angle < (360 - accuracy)) {
        // Проверим длинну векторов
        var len_a = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
        var len_b = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
        if (len_a > accuracy && len_b > accuracy) {
            // При необходимости нормализуем.
            if (Math.abs(len_a - 1) > accuracy) vec3.scale(a, a, 1 / len_a);
            if (Math.abs(len_b - 1) > accuracy) vec3.scale(b, b, 1 / len_b);
            var angle_rad = degToRad(angle);
            var asin = Math.sin(angle_rad);
            var acos = Math.cos(angle_rad);
            var x, y, z;
            if (Math.abs(a[0]) > accuracy && Math.abs(a[1]) > accuracy && Math.abs(a[2]) > accuracy) {
                y = a[1] * acos + b[2] * a[0] * asin - b[0] * a[2] * asin;
                x = (y * a[0] - b[2] * asin) / a[1];
                z = (b[0] * asin + y * a[2]) / a[1];
            }
            else if (Math.abs(a[0]) <= accuracy && Math.abs(a[1]) > accuracy && Math.abs(a[2]) > accuracy) {
                y = a[1] * acos - b[0] * a[2] * asin;
                z = (b[0] * asin + y * a[2]) / a[1];
                x = (b[1] * asin) / a[2];
            }
            else if (Math.abs(a[0]) > accuracy && Math.abs(a[1]) <= accuracy && Math.abs(a[2]) > accuracy) {
                z = a[2] * acos - a[0] * b[1] * asin;
                x = (b[1] * asin + z * a[0]) / a[2];
                y = (b[2] * asin) / a[0];
            }
            else if (Math.abs(a[0]) > accuracy && Math.abs(a[1]) > accuracy && Math.abs(a[2]) <= accuracy) {
                x = a[0] * acos - a[1] * b[2] * asin;
                y = (b[2] * asin + x * a[1]) / a[0];
                z = (b[0] * asin) / a[1];
            }
            else if (Math.abs(a[0]) <= accuracy && Math.abs(a[1]) <= accuracy && Math.abs(a[2]) > accuracy) {
                z = acos / a[2];
                y = - (b[0] * asin) / a[2];
                x = (b[1] * asin) / a[2];
            }
            else if (Math.abs(a[0]) <= accuracy && Math.abs(a[1]) > accuracy && Math.abs(a[2]) <= accuracy) {
                y = acos / a[1];
                z = (b[0] * asin) / a[1];
                x = - (b[2] * asin) / a[1];
            }
            else if (Math.abs(a[0]) > accuracy && Math.abs(a[1]) <= accuracy && Math.abs(a[2]) <= accuracy) {
                x = acos / a[0];
                y = (b[2] * asin) / a[0];
                z = - (b[1] * asin) / a[0];
            }
            result = [x, y, z];
            vec3.normalize(result, result);
        }
    }

    //console.log('result: ' + result);

    return result;
}

// Возвращается векторное произведение. Вектора в параметрах могут быть любыми.
function get_vec_multiply(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// Возвращает скалярное произведение векторов.
function get_scalar_multiple(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

// Возвращает вектор оси вращения и угол. При повороте по часовой стрелке вектор a переводится в b.
function get_rotation(a, b) {
    var result = { result: 'ok', vec: [0, 0, 0], angle: 0 };
    // Проверим длинны векторов.
    var len_a = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
    var len_b = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]);
    if (len_a > accuracy && len_b > accuracy) {
        // Проверим на параллельность.
        var k = len_a / len_b;
        if (
            Math.abs(a[0] - k * b[0]) < accuracy
            && Math.abs(a[1] - k * b[1]) < accuracy
            && Math.abs(a[2] - k * b[2]) < accuracy
        ) {
            result.result = 'unidirectional';
        }
        else if (
            Math.abs(a[0] + k * b[0]) < accuracy
            && Math.abs(a[1] + k * b[1]) < accuracy
            && Math.abs(a[2] + k * b[2]) < accuracy
        ) {
            result.result = 'opposite';
        }
        else {
            result.vec = get_vec_multiply(a, b);
            vec3.normalize(result.vec, result.vec);
            var sm = get_scalar_multiple(a, b);
            var cos_angle = (sm / len_a) / len_b;
            result.angle = radToDeg(Math.acos(cos_angle));

            //console.log(a[0].toFixed(2) + ' ' + a[1].toFixed(2) + ' ' + a[2].toFixed(2));
            //console.log(result.angle.toFixed(2) + ' : ' + result.vec[0].toFixed(2) + ' ' + result.vec[1].toFixed(2) + ' ' + result.vec[2].toFixed(2));
            //console.log('---');
        }
    }
    else {
        result.result = 'length 0';
    }
    return result;
}

// Получаем элемент canvas.
var canvas = document.getElementById("game_canvas");
canvas.width = 900;
canvas.height = 800;

var gl;
var mvMatrix = mat4.create();
var pMatrix = mat4.create();
var moonTexture;
var lastTime;
var player_obj;
var moons = [];

var accuracy = 0.0000001; // Точность для сравнений чисел с плавающей точкой. (Math.abs(a - b) < accuracy)

var show_axis = document.getElementById("show_axis");
var oxyz_obj;
var use_oxyz = show_axis.checked;

var vec_dir_html = document.getElementById("vec_dir");
var vec_speed_html = document.getElementById("vec_speed");

/*

function test_rotate_vecs (va, vb, angle, vneed, num)
{
    var result = rotate_vecs(va, vb, angle);
    if (result)
    {
        if (
            Math.abs(result[0] - vneed[0]) < accuracy
            && Math.abs(result[1] - vneed[1]) < accuracy
            && Math.abs(result[2] - vneed[2]) < accuracy
        ) {
            console.log('Тест ' + num + ' пройден');
        }
        else
        {
            var order = 'Ошибка теста ' + num + '. Ожидалось: ' + vneed[0] + ' ' + vneed[1] + ' ' + vneed[2];
            order += ', но получено ' + result[0] + ' ' + result[1] + ' ' + result[2];
            order += '. Угол ' + angle;
            console.log(order);
        }
    }
    else
    {
        console.log('Ошибка теста ' + num + ' - ошибка входных данных.');
    }
}

console.log('Начат тест функции вращения векторов');
var data = [
    [0, 1, 0], [0, 0, 1], 90, [-1, 0, 0],
     [0.707106781, 0.707106781, 0], [0, 0, 1], 45, [0, 1, 0],
     [0, 0, 1], [0, 1, 0], 90, [1, 0, 0],
     [1, 0, 0], [0, 0, -1], 4, [0.99756405, -0.069756474, 0]
];
for (var ii = 0; ii < data.length; ii += 4) test_rotate_vecs(data[ii], data[ii + 1], data[ii + 2], data[ii + 3], ii/4 + 1);

//*/

// Рисуем.
function drawScene() {
    gl.viewport(0, 0, gl.viewportWidth, gl.viewportHeight);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mat4.perspective(pMatrix, 45, gl.viewportWidth / gl.viewportHeight, 0.1, 1000.0);
    mat4.identity(mvMatrix);

    player_obj.draw(gl, pMatrix);

    if (use_oxyz) oxyz_obj.draw(player_obj, gl, pMatrix);

    for (var i = 0; i < moons.length; i++) moons[i].draw(gl, pMatrix, player_obj);
}


document.getElementsByTagName("body")[0].onload = webGLStart;

//alert("Разрешение вашего экрана: "+ window.screen.width +"x"+ window.screen.height);
//alert("Размер видимой области браузера: "+ document.documentElement.clientWidth +"x"+ document.documentElement.clientHeight);
