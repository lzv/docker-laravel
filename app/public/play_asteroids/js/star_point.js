(function(){

	function StarPoint (max_x, max_y) {
		this.coords = [Math.random() * max_x, Math.random() * max_y];
		this.color = '#ffffff';
	}

	StarPoint.prototype = {

		// Для достижения эффекта мерцания.
		setNewColor : function () {
			var rand = 1 - Math.pow(Math.random(), 5); // Сдвигаем вероятность в более яркий свет.
			if (rand == 1) rand -= 0.01;
			var p = Math.floor(rand * 16).toString(16);
			this.color = '#' + p + p + p + p + p + p;
		},

		render : function (ctx) {
			this.setNewColor();
			ctx.beginPath();
			ctx.fillStyle = this.color;
			ctx.arc(this.coords[0], this.coords[1], 1, 0, Math.PI * 2, false);
			ctx.closePath();
			ctx.fill();
		}

	};

	window.StarPoint = StarPoint;

})();