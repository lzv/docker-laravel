@use('App\Enums\MainMenuType')
@props(['items'])

@if ($items->isNotEmpty())
    <ul {{ $attributes }}>

        @foreach ($items as $item)
            <li @class(['active' => $item->is_active])>

                @switch($item->type)
                    @case(MainMenuType::Url)
                    @case(MainMenuType::Route)
                        <a href="{{ $item->url }}">{{ $item->loc_name }}</a>
                    @break

                    @case(MainMenuType::Header)
                        <p>{{ $item->loc_name }}</p>
                    @break

                    @default
                @endswitch

                @if ($item->children->isNotEmpty())
                    <x-left-menu-submenu :items="$item->children" />
                @endif

            </li>
        @endforeach

    </ul>
@endif
