@use('App\Enums\MainMenuType')

<nav class="top-row-menu">
    <ul>

        <li @class(['menu-head', 'active' => request()->is('/')])><a href="/">{{ __('Главная') }}</a></li>

        @foreach ($items as $item)
            @switch($item->type)
                @case(MainMenuType::Url)
                @case(MainMenuType::Route)
                    <li @class(['active' => $item->is_active])><a href="{{ $item->url }}">{{ $item->loc_name }}</a></li>
                @break

                @case(MainMenuType::Header)
                    <li @class(['active' => $item->is_active])>
                        <details name="nav-menu">
                            <summary>
                                {{ $item->loc_name }}
                                <span>
                                    <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                                        <polygon points="4,8 20,8 12,18" />
                                    </svg>
                                </span>
                            </summary>

                            <x-top-menu-submenu class="top_dropdown_menu" :items="$item->children" />

                        </details>
                    </li>
                @break

                @default
            @endswitch
        @endforeach

    </ul>
</nav>
