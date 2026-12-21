(function(){

	var radiuses = [25, 19, 10];    // Радиусы камней в зависимости от размера.
	var speeds = [50, 100, 150];    // Скорости камней в зависимости от размера, пикселов в секунду.
	var points = [100, 200, 400];   // Сколько очков дается за подбитие этого камня.
	var sub_stones = [3, 2, 0];     // Сколько камней меньшего размера вылетает из этого камня.
	var weights = [12, 3, 1];       // Вес камня, для некоторых расчетов.
	var fill_color = '#eeeeee';     // Цвет заливки камней.
	var border_color = '#000000';   // Цвет границы камней.

	// coords - координаты центра; size - от 0 до 2, целое; angle - угол движения в градусах от оси ox.
	function Stone (coords, size, angle) {
		this.coords = [coords[0], coords[1]];
		this.size = size;
		this.angle = angle;
	}

	Stone.prototype = {

		// dt - прошедшее время в секундах.
		update : function (dt) {
			var rad_angle = (this.angle / 180) * Math.PI; // Угол в радианах.
			var one_vector = [Math.cos(rad_angle), Math.sin(rad_angle)];
			var vector_speed = [one_vector[0] * speeds[this.size], one_vector[1] * speeds[this.size]];
			this.coords[0] += vector_speed[0] * dt;
			this.coords[1] += vector_speed[1] * dt;
		},

		render: function(ctx) {
			ctx.beginPath();
			ctx.fillStyle = fill_color;
			ctx.strokeStyle = border_color;
			ctx.lineWidth = 1;
			ctx.arc(this.coords[0], this.coords[1], radiuses[this.size], 0, Math.PI * 2, false);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		},

		get_radius : function () {
			return radiuses[this.size];
		},

		get_points : function () {
			return points[this.size];
		},

		get_sub_stones_count : function () {
			return sub_stones[this.size];
		},

		get_weight : function () {
			return weights[this.size];
		}

	};

	window.Stone = Stone;
})();