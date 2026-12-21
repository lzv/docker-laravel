(function(){

	var radius = 3;         // Радиус пули.
	var start_speed = 300;  // Стартовая скорость пули, пикселов в секунду.]
	var color = '#ff0000';  // Цвет пули.

	function Bullets (player) {
		this.life_time = 5;                         // Время до самоуничтожения пули в секундах.
		this.coords = player.get_point_front();     // Координаты центра пули.
		this.vector_speed = [0, 0];                 // Вектор скорости пули.
		var player_one_vector = player.get_dir_one_vector();
		this.vector_speed[0] = player.vector_speed[0] + player_one_vector[0] * start_speed;
		this.vector_speed[1] = player.vector_speed[1] + player_one_vector[1] * start_speed;
		// Сдвиг пули, что бы игрок не взорвался от нее.
		this.coords[0] += player_one_vector[0] * (radius + 1);
		this.coords[1] += player_one_vector[1] * (radius + 1);
	}

	Bullets.prototype = {

		// dt - прошедшее время в секундах.
		update : function (dt) {
			this.life_time -= dt;
			this.coords[0] += this.vector_speed[0] * dt;
			this.coords[1] += this.vector_speed[1] * dt;
		},

		render: function(ctx) {
			ctx.beginPath();
			ctx.fillStyle = color;
			ctx.arc(this.coords[0], this.coords[1], radius, 0, Math.PI * 2, false);
			ctx.closePath();
			ctx.fill();
		},

		get_radius : function () {
			return radius;
		}

	};

	window.Bullets = Bullets;
})();