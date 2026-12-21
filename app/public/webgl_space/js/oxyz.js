(function(){

	var vertices = [
		0.0, 0.0, 0.0,
		1.0, 0.0, 0.0,
		0.0, 1.0, 0.0,
		0.0, 0.0, 0.0,
		1.0, 0.0, 0.0,
		0.0, 0.0, 1.0,
		0.0, 0.0, 0.0,
		0.0, 1.0, 0.0,
		0.0, 0.0, 1.0
	];

	var vert_colors = [
		0.2,  0.2,  0.2,  1.0,
		1.0,  0.0,  0.0,  1.0,
		0.0,  1.0,  0.0,  1.0,
		0.2,  0.2,  0.2,  1.0,
		1.0,  0.0,  0.0,  1.0,
		0.0,  0.0,  1.0,  1.0,
		0.2,  0.2,  0.2,  1.0,
		0.0,  1.0,  0.0,  1.0,
		0.0,  0.0,  1.0,  1.0
	];

	var shaderProgram = null;
	var verticesBuffer = null;
	var colorsBuffer = null;

	function Oxyz () {}

	Oxyz.prototype = {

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
				verticesBuffer.numItems = 9;
			}

			if (colorsBuffer == null)
			{
				colorsBuffer = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, colorsBuffer);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vert_colors), gl.STATIC_DRAW);
				colorsBuffer.itemSize = 4;
				colorsBuffer.numItems = 9;
			}
		},

		draw : function (player_obj, gl, pMatrix)
		{
			gl.enableVertexAttribArray(shaderProgram.attrVertexPosition);
			gl.enableVertexAttribArray(shaderProgram.attrVertexColor);

			gl.useProgram(shaderProgram);

			var mvMatrix = mat4.create();
			//var world_move_vec = [-player_obj.view_center[0], -player_obj.view_center[1], -player_obj.view_center[2]];
			//mat4.multiply(mvMatrix, mvMatrix, player_obj.getWorldRotMatrix());
			mat4.translate(mvMatrix, mvMatrix, [0, 0, -2]);
			mat4.multiply(mvMatrix, mvMatrix, player_obj.getWorldRotMatrix());
			mat4.scale(mvMatrix, mvMatrix, [0.2, 0.2, 0.2]);

			gl.uniformMatrix4fv(shaderProgram.pMatrixUniform, false, pMatrix);
			gl.uniformMatrix4fv(shaderProgram.mvMatrixUniform, false, mvMatrix);

			gl.bindBuffer(gl.ARRAY_BUFFER, verticesBuffer);
			gl.vertexAttribPointer(shaderProgram.attrVertexPosition, verticesBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.bindBuffer(gl.ARRAY_BUFFER, colorsBuffer);
			gl.vertexAttribPointer(shaderProgram.attrVertexColor, colorsBuffer.itemSize, gl.FLOAT, false, 0, 0);

			gl.drawArrays(gl.TRIANGLES, 0, verticesBuffer.numItems);

			gl.disableVertexAttribArray(shaderProgram.attrVertexPosition);
			gl.disableVertexAttribArray(shaderProgram.attrVertexColor);
		}

	};

	window.Oxyz = Oxyz;

})();