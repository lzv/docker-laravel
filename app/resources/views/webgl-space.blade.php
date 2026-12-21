<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="UTF-8" />
    <link href="/webgl_space/css/style.css" type="text/css" rel="stylesheet" />
    <title>{{ __('WebGL - Космос') }}</title>
</head>

<body>
    <div id="main">
        <div id="content">

            <p style="margin-top: 0px;">
                <a href="{{ action([\App\Http\Controllers\PageController::class, 'page'], ['page' => 'webgl/intro'], false) }}">&lt;&lt; {{ __('назад') }}</a>
            </p>

            <p style="margin-left: 15px;">W - {{ __('ускорение вперед') }},
                S - {{ __('слабое ускорение назад') }}.
                A, D - {{ __('вращение вокруг своей оси') }},
                {{ __('стрелки - поворот вверх, вниз, влево, вправо') }}.</p>

            <p style="margin-left: 15px;">{{ __('Вектор скорости') }}: (<span id="vec_speed">&nbsp;</span>).
                {{ __('Вектор направления') }}:
                (<span id="vec_dir">&nbsp;</span>).</p>

            <div id="game_zone">
                <canvas id="game_canvas">&nbsp;</canvas>
                <div id="game_over_overlay">&nbsp;</div>
                <div id="game_over">
                    <h1>{{ __('ИГРА ЗАВЕРШЕНА') }}</h1>
                    <button id="play_again">{{ __('Играть заново') }}</button>
                </div>
            </div>

            <p style="margin-left: 10px;"><label><input type="checkbox" id="show_axis" /> {{ __('показывать координатные оси') }}.</label></p>

            <p style="margin-bottom: 40px;">&nbsp;</p>

        </div>

        <div class="clear">&nbsp;</div>

        <div id="footer">'&copy;LzV
            Все права на контент сайта и его исходный код принадлежат исключительно автору сайта.<br />
            Разрешается цитирование контента с обязательным указанием ссылки на сайт.
        </div>

    </div>

    <script type="text/javascript">
        var patch_to_current_template = '/webgl_space/';
    </script>
    <script type="text/javascript" src="/webgl_space/js/gl-matrix-2.2.0.9.js"></script>
    <script type="text/javascript" src="/webgl_space/js/input.js"></script>

    <script id="player-shader-vs" type="x-shader/x-vertex">
            attribute vec3 aVertexPosition;
            attribute vec4 aVertexColor;

            uniform mat4 uMVMatrix;
            uniform mat4 uPMatrix;

            varying vec4 vColor;

            void main(void) {
                gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
                vColor = aVertexColor;
            }
        </script>

    <script id="player-shader-fs" type="x-shader/x-fragment">
            precision mediump float;

            varying vec4 vColor;

            void main(void) {
                gl_FragColor = vColor;
            }
        </script>

    <script id="sphere-shader-vs" type="x-shader/x-vertex">
            attribute vec3 aVertexPosition;
            attribute vec3 aVertexNormal;
            attribute vec2 aTextureCoord;

            uniform mat4 uMVMatrix;
            uniform mat4 uPMatrix;
            uniform mat3 uNMatrix;
            uniform vec3 uLightingDirection;

            varying vec2 vTextureCoord;
            varying vec3 vLightWeighting;

            void main(void)
            {
                gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
                vTextureCoord = aTextureCoord;

                vec3 transformedNormal = uNMatrix * aVertexNormal;
                float directionalLightWeighting = max(dot(transformedNormal, uLightingDirection), 0.0);
                vLightWeighting = vec3(0.2, 0.2, 0.2) + vec3(1.0, 1.0, 1.0) * directionalLightWeighting;
            }
        </script>

    <script id="sphere-shader-fs" type="x-shader/x-fragment">
            precision mediump float;

            varying vec2 vTextureCoord;
            varying vec3 vLightWeighting;

            uniform sampler2D uSampler;

            void main(void) {
                vec4 textureColor = texture2D(uSampler, vTextureCoord);
                gl_FragColor = vec4(textureColor.rgb * vLightWeighting, textureColor.a);
            }
        </script>

    <script type="text/javascript" src="/webgl_space/js/player.js"></script>
    <script type="text/javascript" src="/webgl_space/js/oxyz.js"></script>
    <script type="text/javascript" src="/webgl_space/js/sphere.js"></script>
    <script type="text/javascript" src="/webgl_space/js/app.js"></script>

</body>

</html>
