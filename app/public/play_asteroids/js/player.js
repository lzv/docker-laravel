(function(){

	var g = 300;                // Ускорение - на сколько изменяется скорость (модуль вектора this.vector_move)
								// за секунду удержания клавиши UP.
	var turn_speed = 220;       // Скорость поворота - в градусах за секунду.
	var r = 20;                 // Радиус описанного круга в пикселах.
	var back_color = '#dddddd'; // Цвет заливки игрока.


	function Player (coords) {
		this.coords = coords;       // Координаты центра круга, в который вписан игрок.
		this.angle = 270;           // Угол поворота игрока в градусах, от направления оси x полотна canvas.
		this.vector_speed = [0, 0]; // Текущий вектор скорости игрока - пикселов в секунду.

	}

	Player.prototype = {

		get_radius : function () {
			return r;
		},

		// Сброс параметров движения и положения.
		reset : function (coords) {
			this.coords = coords;
			this.angle = 270;
			this.vector_speed = [0, 0];
		},

		// Возвращается единичный вектор направления игрока (куда он "смотрит").
		// Можно получить вектор со смещением d_angle в градусах.
		get_dir_one_vector : function (d_angle) {
			var angle = this.angle;
			if (typeof d_angle === 'number') angle += d_angle;
			angle = (angle / 180) * Math.PI;            // Теперь угол в радианах.
			return [Math.cos(angle), Math.sin(angle)];
		},

		// dt - прошедшее время в секундах, turning - LEFT, RIGHT или false, move_change - true или false.
		update: function(dt, turning, move_change) {
			// Если поворачиваем, меняем угол.
			if (turning) {
				this.angle += (turning === 'RIGHT' ? 1 : -1) * dt * turn_speed;
				if (this.angle >= 360) this.angle -= 360;
				if (this.angle < 0) this.angle += 360;
			}
			// Если действует ускорение, меняем вектор движения.
			if (move_change) {
				var dir_one_vector = this.get_dir_one_vector();
				var d_speed = dt * g;                               // Изменение модуля вектора скорости.
				this.vector_speed[0] += dir_one_vector[0] * d_speed;
				this.vector_speed[1] += dir_one_vector[1] * d_speed;
			}
			// Теперь перемещаем самого игрока.
			this.coords[0] += this.vector_speed[0] * dt;
			this.coords[1] += this.vector_speed[1] * dt;
		},

		// Координаты "носа" игрока.
		get_point_front : function () {
			var o_vector = this.get_dir_one_vector();
			return [this.coords[0] + o_vector[0] * r, this.coords[1] + o_vector[1] * r];
		},

		// Координаты задней левой вершины.
		get_poind_back_left : function () {
			var o_vector = this.get_dir_one_vector(-145);
			return [this.coords[0] + o_vector[0] * r, this.coords[1] + o_vector[1] * r];
		},

		// Координаты задней правой вершины.
		get_poind_back_right : function () {
			var o_vector = this.get_dir_one_vector(145);
			return [this.coords[0] + o_vector[0] * r, this.coords[1] + o_vector[1] * r];
		},

		render: function(ctx) {
			var point_f = this.get_point_front();
			var point_bl = this.get_poind_back_left();
			var point_br = this.get_poind_back_right();
			ctx.beginPath();
			ctx.fillStyle = back_color;
			ctx.moveTo(point_f[0], point_f[1]);
			ctx.lineTo(point_bl[0], point_bl[1]);
			ctx.lineTo(point_br[0], point_br[1]);
			ctx.closePath();
			ctx.fill();
		}

	};

	window.Player = Player;
})();