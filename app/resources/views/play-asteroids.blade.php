<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="UTF-8" />
    <link href="/play_asteroids/css/style.css" type="text/css" rel="stylesheet" />
    <title>{{ __('Игра Астероиды') }}</title>
</head>

<body>
    <div id="main">
        <div id="content">

            <p style="margin-top: 0px;">
                <a href="{{ action([\App\Http\Controllers\PageController::class, 'page'], ['page' => 'asteroids'], false) }}">&lt;&lt; {{ __('назад') }}</a>
            </p>

            <p id="game_rules">{{ __('Управление') }}: LEFT, RIGHT - {{ __('поворот') }},
                UP - {{ __('ускорение') }}, SPACE - {{ __('выстрел') }}.</p>

            <p id="game_info">{{ __('Счет') }}: <span id="game_count">0</span></p>

            <div id="game_zone">
                <canvas id="game_canvas">&nbsp;</canvas>
                <div id="game_over_overlay">&nbsp;</div>
                <div id="game_over">
                    <h1>{{ __('ИГРА ЗАВЕРШЕНА') }}</h1>
                    <button id="play_again">{{ __('Играть заново') }}</button>
                </div>
            </div>

        </div>

        <div class="clear">&nbsp;</div>

        <div id="footer">'&copy;LzV
            Все права на контент сайта и его исходный код принадлежат исключительно автору сайта.<br />
            Разрешается цитирование контента с обязательным указанием ссылки на сайт.
        </div>
    </div>

    <script type="text/javascript">
        var patch_to_current_template = '/play_asteroids/';
    </script>
    <script type="text/javascript" src="/play_asteroids/js/resources.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/input.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/star_point.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/stones.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/player.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/bullets.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/explosion.js"></script>
    <script type="text/javascript" src="/play_asteroids/js/app.js"></script>

</body>

</html>
