// A cross-browser requestAnimationFrame
// See https://hacks.mozilla.org/2011/08/animating-with-javascript-from-setinterval-to-requestanimationframe/
var requestAnimFrame = (function(){
	return window.requestAnimationFrame       ||
		window.webkitRequestAnimationFrame ||
		window.mozRequestAnimationFrame    ||
		window.oRequestAnimationFrame      ||
		window.msRequestAnimationFrame     ||
		function(callback){
			window.setTimeout(callback, 1000 / 60);
		};
})();

// По поводу определения столкновений - по хорошему нужно проверять положение объектов не в какой то мгновенный
// момент времени, а весь путь их движения от прошлой проверки до текущей. Но весьма вероятно возникли бы проблемы
// с производительностью. Так же, промежутки проверки достаточно малы, что бы поймать момент перекрытия объектов.
// Исключаем случай, когда игрок разгонится так, что будет отрисовываться только в нескольких местах на всем
// игровом поле - в этом случае смысл игры пропадает.

// Получаем элемент canvas.
var canvas = document.getElementById("game_canvas");
var ctx = canvas.getContext("2d");
canvas.width = 900;
canvas.height = 800;

// Глобальные переменные.
var lastTime;                                           // Время в милисекундах, когда был отрисован последний кадр.
var lastFire = 0;                                       // Время в милисекундах, когда был последний выстрел.
var isGameOver;                                         // Флаг, завершена ли игра.
var score = 0;                                          // Счет игры.
var scoreEl = document.getElementById('game_count');    // Элемент html со счетом игры.
var gameTime = 0;                                       // Время игры.

var player = new Player([canvas.width / 2, canvas.height / 2]); // Объект игрока.

var explosions = [];    // Объекты взрывов.
var stars = [];         // Объекты звезд.
var bullets = [];       // Объекты пуль.
var stones = [];        // Объекты камней.

var accuracy = 0.01;  // Точность некоторых вычислений.

// Главный цикл игры
function main() {
	var now = Date.now();
	var dt = (now - lastTime) / 1000.0;
	update(dt);
	render();
	lastTime = now;
	requestAnimFrame(main);
}

// Обновление объектов игры.
function update(dt) {
	var i;
	gameTime += dt;

	// Обновление взрывов, удаление уже завершившихся.
	for (i = 0; i < explosions.length; i++) {
		explosions[i].update(dt);
		if (explosions[i].done) {
			explosions.splice(i, 1);
			i--;
		}
	}

	// Обновляем камни. Проверяем количество камней на поле, при необходимости добавляем новые.
	var stones_weight = 0;
	for (i = 0; i < stones.length; i++) {
		stones[i].update(dt);
		check_coords_on_canvas(stones[i]);
		stones_weight += stones[i].get_weight();
	}
	if (stones_weight < 50) {
		// Добавляем новый камень, но следим, что бы он не появился на месте игрока.
		var max_x = canvas.width - player.get_radius() * 2 - 50;
		var max_y = canvas.height - player.get_radius() * 2 - 50;
		var new_x = Math.random() * max_x + player.coords[0] + player.get_radius() + 25;
		var new_y = Math.random() * max_y + player.coords[1] + player.get_radius() + 25;
		stones.push(new Stone([new_x, new_y], 0, Math.random() * 360));
	}

	// Добавляем пули, если игрок стреляет.
	if (input.isDown('SPACE') && (Date.now() - lastFire) > 100) {
		lastFire = Date.now();
		bullets.push(new Bullets(player));
		score += 1;
	}

	// Обновляем все пули, удаляем с завершившимся сроком жизни.
	for (i = 0; i < bullets.length; i++) {
		bullets[i].update(dt);
		check_coords_on_canvas(bullets[i]);
		if (bullets[i].life_time < 0 || check_collision_with_player(bullets[i])) {
			bullets.splice(i, 1);
			i--;
		}
	}

	// Проверяем столкновение пуль и камней
	for (i = 0; i < stones.length; i++)
		for (var j = 0; j < bullets.length; j++)
			if (check_collision_two_objects(bullets[j], stones[i])) {
				explosions.push(new Explosion(stones[i].coords));
				score += stones[i].get_points();
				// Добавляем камни меньшего размера.
				var new_stones_count = stones[i].get_sub_stones_count();
				if (new_stones_count > 0) {
					var angle_sector = 360 / new_stones_count;
					var new_size = stones[i].size + 1;
					var new_coords = stones[i].coords;
					var start_angle = Math.random() * angle_sector;
					for (var k = 0; k < new_stones_count; k++)
						stones.push(new Stone(new_coords, new_size, start_angle + k * angle_sector));
				}
				bullets.splice(j, 1);
				stones.splice(i, 1);
				i--;
				break;
			}

	// Отслеживаем столкновение камней и игрока.
	for (i = 0; i < stones.length; i++)
		if (check_collision_with_player(stones[i])) {
			explosions.push(new Explosion(player.coords));
			gameOver();
			break;
		}

	// Обновляем игрока.
	var turning = false;
	if (input.isDown('LEFT')) turning = 'LEFT';
	else if (input.isDown('RIGHT')) turning = 'RIGHT';
	player.update(dt, turning, input.isDown('UP'));
	check_coords_on_canvas(player);

	if (!isGameOver) scoreEl.innerHTML = score + '';
}

// Проверяем столкновение двух объектов-кругов, со свойством coords и методом get_radius().
function check_collision_two_objects (obj1, obj2) {
	var result = false;
	// Сначала проверим быстро - по координатам, затем - по расстоянию между центрами.
	var distance = obj1.get_radius() + obj2.get_radius();
	var dx = Math.abs(obj1.coords[0] - obj2.coords[0]);
	var dy = Math.abs(obj1.coords[1] - obj2.coords[1]);
	if (dx <= distance && dy <= distance) result = (Math.sqrt(dx * dx + dy * dy) <= distance);
	return result;
}

// Объект - круг со свойством coords и методом get_radius().
function check_collision_with_player (obj) {
	var result = false;
	if (!isGameOver) {
		var obj_x = obj.coords[0];
		var obj_y = obj.coords[1];
		var obj_r = obj.get_radius();
		var pl_x = player.coords[0];
		var pl_y = player.coords[1];
		var pl_r = player.get_radius();
		var distance = obj_r + pl_r;
		var dx = Math.abs(obj_x - pl_x);
		var dy = Math.abs(obj_y - pl_y);
		// Отсекаем объекты, которые слишком далеко.
		// Сначала простая проверка, для ускорения быстродействия, затем вторая уточняющая.
		// А после нее идет абсолютно точная проверка.
		if (dx <= distance && dy <= distance)
			if (Math.sqrt(Math.pow(dx, 2) + Math.pow(dy, 2)) <= distance) {
				// Расстояние между центрами объектов не больше суммы их радиусов.
				// Найдем пересечение окружности объекта и стороны треугольника игрока, для каждой из сторон.
				var pl_fr = player.get_point_front();
				var pl_bl = player.get_poind_back_left();
				var pl_br = player.get_poind_back_right();
				if (!result) result = check_intersection_with_line_and_circle(pl_fr, pl_bl, [obj_x, obj_y], obj_r);
				if (!result) result = check_intersection_with_line_and_circle(pl_fr, pl_br, [obj_x, obj_y], obj_r);
				if (!result) result = check_intersection_with_line_and_circle(pl_bl, pl_br, [obj_x, obj_y], obj_r);
				// При высокой скорости может случиться так, что объект окажется полностью внутри игрока,
				// без пересечений с границами. check_intersection_with_line_and_circle() это не отследит.
				// Но проверять это дополнительно что то лень. Вероятность того, что в игре что-либо
				// пролетит сквозь игрока, даже без такой проверки, весьма мала.
			}
	}
	if (result) {
		explosions.push(new Explosion([pl_x, pl_y]));
		gameOver();
	}
	return result;
}

// Проверка, есть ли пересечение с окружностью с центром po радиуса r с линией, на которой лежат точки p1 и p2.
// Причем, пересечение должно быть между указанными точками.
function check_intersection_with_line_and_circle (p1, p2, po, r) {
	var result;
	// Найдем коэффициенты уравнения прямой.
	var A = p1[1] - p2[1];
	var B = p2[0] - p1[0];
	var C = p1[0] * p2[1] - p2[0] * p1[1];
	// Найдем вектор p1-p2 и его длинну.
	var v_p1_p2 = [p2[0] - p1[0], p2[1] - p1[1]];
	var v_p1_p2_len = Math.sqrt(v_p1_p2[0] * v_p1_p2[0] + v_p1_p2[1] * v_p1_p2[1]);
	// Проверим, не лежит ли центр окружности на прямой.
	if (Math.abs(A * po[0] + B * po[1] + C) < accuracy) {
		// po на прямой. Найдем длинны векторов po-p1 и po-p2.
		var v_po_p1 = [p1[0] - po[0], p1[1] - po[1]];
		var v_po_p2 = [p2[0] - po[0], p2[1] - po[1]];
		var v_po_p1_len = Math.sqrt(v_po_p1[0] * v_po_p1[0] + v_po_p1[1] * v_po_p1[1]);
		var v_po_p2_len = Math.sqrt(v_po_p2[0] * v_po_p2[0] + v_po_p2[1] * v_po_p2[1]);
		// Проверяем, лежит ли окружность вне отрезка.
		result = (v_po_p1_len + v_po_p2_len <= v_p1_p2_len + r * 2);
	} else {
		// Найдем координаты основания перпендикуляра, опущенного из po на прямую.
		// Учитываем, что A и B не могут быть одновременно равны 0.
		var pp = [0, 0];
		if (Math.abs(A) < accuracy) {
			pp[0] = po[0];
			pp[1] = C / B;
		} else if (Math.abs(B) < accuracy) {
			pp[0] = C / A;
			pp[1] = po[1];
		} else {
			pp[1] = (A * A * po[1] - C * B - po[0] * B * A) / (B * B + A * A);
			pp[0] = 0 - B * pp[1] / A - C / A;
		}
		// Вектор из центра окружности к основанию перпендикуляра.
		var v_po_pp = [pp[0] - po[0], pp[1] - po[1]];
		var v_po_pp_len = Math.sqrt(v_po_pp[0] * v_po_pp[0] + v_po_pp[1] * v_po_pp[1]);
		if (v_po_pp_len <= r) {
			// Найдем вектора pp-p1 и pp-p2 и их длинны.
			var v_pp_p1 = [p1[0] - pp[0], p1[1] - pp[1]];
			var v_pp_p2 = [p2[0] - pp[0], p2[1] - pp[1]];
			var v_pp_p1_len = Math.sqrt(v_pp_p1[0] * v_pp_p1[0] + v_pp_p1[1] * v_pp_p1[1]);
			var v_pp_p2_len = Math.sqrt(v_pp_p2[0] * v_pp_p2[0] + v_pp_p2[1] * v_pp_p2[1]);
			// Найдем половину расстояния между точками пересечения. Затем проверим положение.
			var r_per = Math.sqrt(r * r - v_po_pp_len * v_po_pp_len);
			result = (v_pp_p1_len + v_pp_p2_len <= v_p1_p2_len + 2 * r_per);
		} else {
			// Длинна перпендикуляра больше радиуса. Пересечения нет.
			result = false;
		}
	}
	return result;
}

// Контроль положения на игровом поле.
function check_coords_on_canvas (obj) {
	if (obj.coords[0] < 0) obj.coords[0] += canvas.width;
	else if (obj.coords[0] > canvas.width) obj.coords[0] -= canvas.width;
	if (obj.coords[1] < 0) obj.coords[1] += canvas.height;
	else if (obj.coords[1] > canvas.height) obj.coords[1] -= canvas.height;
}

// Отрисовка всего.
function render() {
	var i;
	// Отрисовка фона.
	ctx.fillStyle = '#000000';
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	// Отрисовка объектов.
	for (i = 0; i < stars.length; i++) stars[i].render(ctx);
	for (i = 0; i < stones.length; i++) stones[i].render(ctx);
	for (i = 0; i < bullets.length; i++) bullets[i].render(ctx);
	if (!isGameOver) player.render(ctx);
	for (i = 0; i < explosions.length; i++) explosions[i].render(ctx);
}

// Однократно запускаемая функция для инициации необходимого.
function init() {
	document.getElementById('play_again').addEventListener('click', function() {
		reset();
	});
	reset();
	main();
}

// Сброс параметров для перезапуска игры.
function reset() {
	document.getElementById('game_over').style.display = 'none';
	document.getElementById('game_over_overlay').style.display = 'none';
	isGameOver = false;
	gameTime = 0;
	score = 0;
	lastTime = Date.now();
	lastFire = 0;
	explosions = [];
	bullets = [];
	stones = [];
	stars = [];
	for (var i = 0; i < 30; i++) stars.push(new StarPoint(canvas.width, canvas.height));
	player.reset([canvas.width / 2, canvas.height / 2]);
}

// Действия при завершении игры.
function gameOver() {
	document.getElementById('game_over').style.display = 'block';
	document.getElementById('game_over_overlay').style.display = 'block';
	isGameOver = true;
}

// Начинаем игру после загрузки ресурсов.
resources.load([
	patch_to_current_template + 'images/sprites.png'
]);
resources.onReady(init);

