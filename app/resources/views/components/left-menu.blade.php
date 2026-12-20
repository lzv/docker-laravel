@if ($items->isNotEmpty())
    <aside class="hidden md:block basis-69.25 w-69.25 grow-0 shrink-0 ps-3.75">
        <nav class="left-menu">

            <x-left-menu-submenu :items="$items" />

        </nav>
    </aside>
@endif
