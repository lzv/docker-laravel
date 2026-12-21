(function () {

	var shaderProgram = null;
	var vertexPositionBuffer = null;
	var vertexNormalBuffer = null;
	var textureCoordBuffer = null;
	var indexesBuffer = null;
	var texture = null;

	var adjustedLD = null;

	// speed_vec - направление движения, величина - изменения координат центра в секунду.
	function Sphere (radius, center)
	{
		this.radius = radius;
		this.center = [center[0], center[1], center[2]];
		this.speed_vec = [
			(Math.random() - 0.5) * 3,
			(Math.random() - 0.5) * 3,
			(Math.random() - 0.5) * 3
		];
		this.rotation_vec = [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5];
		this.rotation_speed = 30 / this.radius;
		this.current_rotation = 0;
	}

	Sphere.prototype = {

		setTexture : function (obj) {
			if (texture == null) texture = obj;
		},

		// dt в секундах.
		update : function (dt)
		{
			if (this.rotation_vec != null && this.rotation_speed > 0)
				this.current_rotation += this.rotation_speed * dt;
			/*this.center[0] += this.speed_vec[0] * dt;
			this.center[1] += this.speed_vec[1] * dt;
			this.center[2] += this.speed_vec[2] * dt;//*/
		},

		initShaders : function (gl)
		{
			if (shaderProgram == null)
			{
				shaderProgram = getObjShaders('sphere');

				shaderProgram.vertexPositionAttribute = gl.getAttribLocation(shaderProgram, "aVertexPosition");
				shaderProgram.vertexNormalAttribute = gl.getAttribLocation(shaderProgram, "aVertexNormal");
				shaderProgram.textureCoordAttribute = gl.getAttribLocation(shaderProgram, "aTextureCoord");

				shaderProgram.pMatrixUniform = gl.getUniformLocation(shaderProgram, "uPMatrix");
				shaderProgram.mvMatrixUniform = gl.getUniformLocation(shaderProgram, "uMVMatrix");
				shaderProgram.nMatrixUniform = gl.getUniformLocation(shaderProgram, "uNMatrix");
				shaderProgram.samplerUniform = gl.getUniformLocation(shaderProgram, "uSampler");
				shaderProgram.lightingDirectionUniform = gl.getUniformLocation(shaderProgram, "uLightingDirection");
			}
		},

		initBuffers : function (gl)
		{
			if (vertexPositionBuffer == null)
			{
				var datas = getSphereBuffersData();

				vertexPositionBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, vertexPositionBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datas.vertices), gl.STATIC_DRAW);
				vertexPositionBuffer.itemSize = 3;
				vertexPositionBuffer.numItems = datas.vertices.length / 3;

				vertexNormalBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, vertexNormalBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datas.normals), gl.STATIC_DRAW);
				vertexNormalBuffer.itemSize = 3;
				vertexNormalBuffer.numItems = datas.normals.length / 3;

				textureCoordBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, textureCoordBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datas.texture_coords), gl.STATIC_DRAW);
				textureCoordBuffer.itemSize = 2;
				textureCoordBuffer.numItems = datas.texture_coords.length / 2;

				indexesBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexesBuffer);
				gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(datas.indexes), gl.STATIC_DRAW);
				indexesBuffer.itemSize = 1;
				indexesBuffer.numItems = datas.indexes.length;
			}
		},

		draw : function (gl, pMatrix, player_obj)
		{
			gl.enableVertexAttribArray(shaderProgram.vertexPositionAttribute);
			gl.enableVertexAttribArray(shaderProgram.vertexNormalAttribute);
			gl.enableVertexAttribArray(shaderProgram.textureCoordAttribute);

			gl.useProgram(shaderProgram);
			gl.uniformMatrix4fv(shaderProgram.pMatrixUniform, false, pMatrix);

			var mvMatrix = mat4.create();
			mat4.copy(mvMatrix, player_obj.getWorldRotMatrix());
			//mat4.multiply(mvMatrix, mvMatrix, player_obj.getWorldRotMatrix());
			var vec_move = [
				this.center[0] - player_obj.view_center[0],
				this.center[1] - player_obj.view_center[1],
				this.center[2] - player_obj.view_center[2]
			];
			mat4.translate(mvMatrix, mvMatrix, vec_move);
			mat4.rotate(mvMatrix, mvMatrix, degToRad(this.current_rotation), this.rotation_vec); // возможно, вектор вращения получается относительный
			mat4.scale(mvMatrix, mvMatrix, [this.radius, this.radius, this.radius]);
			gl.uniformMatrix4fv(shaderProgram.mvMatrixUniform, false, mvMatrix);

			mat4.scale(mvMatrix, mvMatrix, [1/this.radius, 1/this.radius, 1/this.radius]);
			var normalMatrix = mat3.create();
			mat3.normalFromMat4(normalMatrix, mvMatrix);
			//mat4.toInverseMat3(mvMatrix, normalMatrix);
			//mat3.transpose(normalMatrix);
			gl.uniformMatrix3fv(shaderProgram.nMatrixUniform, false, normalMatrix);

			// переделать - высчитывать направление от игрока к центру сферы
			if (adjustedLD == null)
			{
				adjustedLD = vec3.create();
				vec3.normalize(adjustedLD, player_obj.getVecToFront());
				vec3.scale(adjustedLD, adjustedLD, -1);
			}
			gl.uniform3fv(shaderProgram.lightingDirectionUniform, adjustedLD);

			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.uniform1i(shaderProgram.samplerUniform, 0);

			gl.bindBuffer(gl.ARRAY_BUFFER, vertexPositionBuffer);
			gl.vertexAttribPointer(shaderProgram.vertexPositionAttribute, vertexPositionBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ARRAY_BUFFER, vertexNormalBuffer);
			gl.vertexAttribPointer(shaderProgram.vertexNormalAttribute, vertexNormalBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ARRAY_BUFFER, textureCoordBuffer);
			gl.vertexAttribPointer(shaderProgram.textureCoordAttribute, textureCoordBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexesBuffer);
			gl.drawElements(gl.TRIANGLES, indexesBuffer.numItems, gl.UNSIGNED_SHORT, 0);

			gl.disableVertexAttribArray(shaderProgram.vertexPositionAttribute);
			gl.disableVertexAttribArray(shaderProgram.vertexNormalAttribute);
			gl.disableVertexAttribArray(shaderProgram.textureCoordAttribute);
		}
	};

	window.Sphere = Sphere;

})();