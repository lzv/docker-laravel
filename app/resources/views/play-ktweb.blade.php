<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="UTF-8" />
    <link href="/play_ktweb/css/style.css" type="text/css" rel="stylesheet" />
    <title>{{ __('Игра Kolobok time в веб') }}</title>
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="full-screen" content="yes" />
    <meta name="screen-orientation" content="landscape" />
    <meta name="x5-fullscreen" content="true" />
    <meta name="360-fullscreen" content="true" />
</head>

<body>
    <div id="main">
        <div id="content">

            <p style="margin-top: 0px;">
                <a href="{{ action([\App\Http\Controllers\PageController::class, 'page'], ['page' => 'ktweb'], false) }}">&lt;&lt; {{ __('назад') }}</a>
            </p>

            <p id="game_rules">{{ __('Управление') }}: {{ __('WASD или стрелки') }}&nbsp;-
                {{ __('управление движением') }}.
                C&nbsp;- {{ __('окно персонажа') }}.
                Esc&nbsp;- {{ __('пауза или выход') }}.
                {{ __('При клике левой кнопкой мыши по карте, персонаж идет прямо по направлению к указанной точке') }}.</p>

            <div id="game_zone">
                <canvas id="gameCanvas" width="1600" height="1000"></canvas>
            </div>

        </div>

        <div class="clear">&nbsp;</div>

        <div id="footer">'&copy;LzV
            Все права на контент сайта и его исходный код принадлежат исключительно автору сайта.<br />
            Разрешается цитирование контента с обязательным указанием ссылки на сайт.
        </div>

    </div>

    <script src="/play_ktweb/js/definitions.js"></script>
    <script src="/play_ktweb/js/cocos2d-js-v3.2.js"></script>
    <script src="/play_ktweb/js/main.js"></script>

</body>

</html>
