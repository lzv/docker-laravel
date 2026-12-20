<x-layouts.main :title="$page->loc_title" :keywords="$page->loc_keywords" :description="$page->loc_description" :show_left_menu="$show_left_menu">
    {!! $page->loc_text !!}
</x-layouts.main>
