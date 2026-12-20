@props(['title', 'show_left_menu', 'keywords' => '', 'description' => ''])

<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{ $title }}</title>
    <meta name="keywords" content="{{ $keywords }}">
    <meta name="description" content="{{ $description }}">
    @fonts
    @vite(['resources/js/app.js'])
</head>

<body>
    <div
        class="grid grid-cols-1 grid-rows-[auto_auto_1fr_auto] gap-0 min-h-dvh mx-auto min-w-150 max-w-187.5 sm:max-w-none sm:w-187.5 md:w-242.5 lg:w-292.5 bg-white">

        <header class="bg-[#aaa] h-12 sm:h-17.5 md:h-21.5 lg:h-25 p-0 relative content-center text-center">
            <a href="/" class="text-[2rem] sm:text-[3rem] md:text-[3.75rem] lg:text-[4.375rem] text-white">{{ __('Мой домашний сайт') }}</a>
            <x-locale-links />
        </header>

        <x-top-menu />

        <div class="flex flex-row flex-nowrap justify-start gap-0 items-stretch py-7.5">

            @if ($show_left_menu)
                <x-left-menu />
            @endif

            <main class="prose prose-sm prose-corrections max-w-none px-7.5 grow min-w-0">
                {{ $slot }}
            </main>

        </div>

        <footer class="min-h-12.5 border-t border-t-[#ddd] border-t-solid content-center text-center">
            ©LzV
            Все права на контент сайта и его исходный код принадлежат исключительно автору сайта.<br />
            Разрешается цитирование контента с обязательным указанием ссылки на сайт.
        </footer>

    </div>

</body>

</html>
