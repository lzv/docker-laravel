(function(){

	function Explosion (coords) {
		this.coords = [coords[0] - 20, coords[1] - 20]; // Сдвиг для расположения взрыва над нужными координатами.
		this.url = patch_to_current_template + 'images/sprites.png';
		this.pos = [0, 0];
		this.size = [39, 39];
		this.speed = 16;
		this.frame_count = 13;
		this.index = 0;
		this.done = false;
	}

	Explosion.prototype = {

		update: function(dt) {
			if (this.index < this.frame_count) this.index += this.speed * dt;
			if (this.index >= this.frame_count) this.done = true;
		},

		render: function(ctx) {
			var idx = Math.floor(this.index);
			if (idx < this.frame_count) {
				var x = this.pos[0] + (idx * this.size[0]);
				var y = this.pos[1];
				ctx.drawImage(
					resources.get(this.url),
					x, y,
					this.size[0], this.size[1],
					this.coords[0], this.coords[1],
					this.size[0], this.size[1]);
			}
		}

	};

	window.Explosion = Explosion;
})();