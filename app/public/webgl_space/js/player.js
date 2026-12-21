(function(){

	var vertices = [
		-1.5, -0.5,  0.0,
		-0.5,  0.5,  0.0,
		 0.5,  0.5,  0.0,
		 1.5, -0.5,  0.0,
		 0.0,  0.0, -6.0  /* нос корабля */
	];
	var color1 = 0.9;
	var color2 = 0.3;
	var vert_colors = [
		color1,  color1,  color1,  1.0,
		color1,  color1,  color1,  1.0,
		color1,  color1,  color1,  1.0,
		color1,  color1,  color1,  1.0,
		color2,  color2,  color2,  1.0
	];
	var vert_indexes = [0, 1, 3, 2, 4, 1, 0];

	var player_shift_vec = [0, -0.55, -1];

	var shaderProgram = null;
	var verticesBuffer = null;
	var colorsBuffer = null;
	var indexesBuffer = null;

	var rot_speed = 40;
	var a = 2;
	var world_rot_matrix = mat4.create();

	var vec_front = [0, 0, -1];
	var vec_top = [0, 1, 0];

	function Player ()
	{
		this.view_center = [0, 0, 2];
		this.speed_vec = [0, 0, 0];
	}

	Player.prototype = {

		getWorldRotMatrix : function () {
			return mat4.clone(world_rot_matrix);
		},

		getVecToFront : function () {
			return [vec_front[0], vec_front[1], vec_front[2]];
		},

		// dt в секундах.
		update : function (dt)
		{
			var rot_angle = rot_speed * dt;
			var new_top = [0, 0, 0];
			var new_front = [0, 0, 0];
			var need_recalc_matrix = false;
			// Обрабатываем нажатия клавиш, меняем вектора взгляда и верха.
			if ((input.isDown('A') && !input.isDown('D')) || (!input.isDown('A') && input.isDown('D')))
			{
				new_top = rotate_vecs(vec_top, vec_front, (input.isDown('A') ? -rot_angle : rot_angle));
				if (new_top) vec3.copy(vec_top, new_top);
				need_recalc_matrix = true;
			}
			if ((input.isDown('LEFT') && !input.isDown('RIGHT')) || (!input.isDown('LEFT') && input.isDown('RIGHT')))
			{
				new_front = rotate_vecs(vec_front, vec_top, (input.isDown('LEFT') ? rot_angle : -rot_angle));
				if (new_front) vec3.copy(vec_front, new_front);
				need_recalc_matrix = true;
			}
			if ((input.isDown('UP') && !input.isDown('DOWN')) || (!input.isDown('UP') && input.isDown('DOWN')))
			{
				var vecm = get_vec_multiply(vec_top, vec_front);
				new_top = rotate_vecs(vec_top, vecm, (input.isDown('DOWN') ? rot_angle : -rot_angle));
				new_front = rotate_vecs(vec_front, vecm, (input.isDown('DOWN') ? rot_angle : -rot_angle));
				if (new_top && new_front) {
					vec3.copy(vec_top, new_top);
					vec3.copy(vec_front, new_front);
				}
				need_recalc_matrix = true;

				//console.log(vec_top[0].toFixed(2) + ' ' + vec_top[1].toFixed(2) + ' ' + vec_top[2].toFixed(2));
				//console.log(vec_front[0].toFixed(2) + ' ' + vec_front[1].toFixed(2) + ' ' + vec_front[2].toFixed(2));
				//console.log('---');
			}
			if (input.isDown('W'))
			{
				this.speed_vec[0] += vec_front[0] * a * dt;
				this.speed_vec[1] += vec_front[1] * a * dt;
				this.speed_vec[2] += vec_front[2] * a * dt;
			}
			if (input.isDown('S'))
			{
				this.speed_vec[0] -= vec_front[0] * a * dt / 2;
				this.speed_vec[1] -= vec_front[1] * a * dt / 2;
				this.speed_vec[2] -= vec_front[2] * a * dt / 2;
			}

			if (need_recalc_matrix)
			{
				// Получаем матрицу вращения для перевода текущих векторов взгляда и верха в исходные.
				mat4.identity(world_rot_matrix);
				// Сначала переведем плоскость текущих векторов в исходную.
				var normal1 = [-1, 0, 0];
				var normal2 = get_vec_multiply(vec_top, vec_front);
				vec3.normalize(normal2, normal2);
				var need_rot = get_rotation(normal2, normal1);
				// Если нормали параллельны, плоскости уже совпадают, иначе вращаем.
				if (need_rot.result === 'ok')
					mat4.rotate(world_rot_matrix, world_rot_matrix, degToRad(need_rot.angle), need_rot.vec);

				//console.log(need_rot.angle + ' ' + need_rot.vec);

				// Теперь повернем вектора уже в полученной плоскости.
				var rotation2 = mat4.create();
				vec3.transformMat4(new_front, vec_front, world_rot_matrix);
				need_rot = get_rotation(new_front, [0, 0, -1]);
				if (need_rot.result === 'ok')
					mat4.rotate(rotation2, rotation2, degToRad(need_rot.angle), need_rot.vec);
				else if (need_rot.result === 'opposite')
					mat4.rotate(rotation2, rotation2, degToRad(180), normal1);
				// Добавим второе вращение в исходную матрицу.
				mat4.multiply(world_rot_matrix, rotation2, world_rot_matrix);//*/
			}

			this.view_center[0] += this.speed_vec[0] * dt;
			this.view_center[1] += this.speed_vec[1] * dt;
			this.view_center[2] += this.speed_vec[2] * dt;
		},

		initShaders : function (gl)
		{
			if (shaderProgram == null)
			{
				shaderProgram = getObjShaders('player');

				shaderProgram.attrVertexPosition = gl.getAttribLocation(shaderProgram, "aVertexPosition");
				shaderProgram.attrVertexColor = gl.getAttribLocation(shaderProgram, "aVertexColor");

				shaderProgram.pMatrixUniform = gl.getUniformLocation(shaderProgram, "uPMatrix");
				shaderProgram.mvMatrixUniform = gl.getUniformLocation(shaderProgram, "uMVMatrix");
			}
		},

		initBuffers : function (gl)
		{
			if (verticesBuffer == null)
			{
				verticesBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, verticesBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
				verticesBuffer.itemSize = 3;
				verticesBuffer.numItems = 5;
			}

			if (colorsBuffer == null)
			{
				colorsBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, colorsBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vert_colors), gl.STATIC_DRAW);
				colorsBuffer.itemSize = 4;
				colorsBuffer.numItems = 5;
			}

			if (indexesBuffer == null)
			{
				indexesBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexesBuffer);
				gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(vert_indexes), gl.STATIC_DRAW);
				indexesBuffer.itemSize = 1;
				indexesBuffer.numItems = 7;
			}
		},

		draw : function (gl, pMatrix)
		{
			gl.enableVertexAttribArray(shaderProgram.attrVertexPosition);
			gl.enableVertexAttribArray(shaderProgram.attrVertexColor);

			gl.useProgram(shaderProgram);

			var mvMatrix = mat4.create();
			mat4.translate(mvMatrix, mvMatrix, player_shift_vec);
			//mat4.translate(mvMatrix, mvMatrix, this.view_center);
			//mat4.rotate(mvMatrix, mvMatrix, degToRad(10), [1, 0, 0]);
			mat4.scale(mvMatrix, mvMatrix, [0.05, 0.05, 0.05]);

			gl.uniformMatrix4fv(shaderProgram.pMatrixUniform, false, pMatrix);
			gl.uniformMatrix4fv(shaderProgram.mvMatrixUniform, false, mvMatrix);

			gl.bindBuffer(gl.ARRAY_BUFFER, verticesBuffer);
			gl.vertexAttribPointer(shaderProgram.attrVertexPosition, verticesBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ARRAY_BUFFER, colorsBuffer);
			gl.vertexAttribPointer(shaderProgram.attrVertexColor, colorsBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexesBuffer);
			gl.drawElements(gl.TRIANGLE_STRIP, indexesBuffer.numItems, gl.UNSIGNED_SHORT, 0);

			gl.disableVertexAttribArray(shaderProgram.attrVertexPosition);
			gl.disableVertexAttribArray(shaderProgram.attrVertexColor);
		}
	};

	window.Player = Player;

})();