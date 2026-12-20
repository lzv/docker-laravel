@use('App\Support\Helper')

<div class="text-lg absolute bottom-1.25 right-3">

    @if (Helper::isLocale('ru'))
        <b>Рус</b>
    @else
        <a href="{{ route('locale.switch', 'ru') }}">Рус</a>
    @endif

    /

    @if (Helper::isLocale('en'))
        <b>Eng</b>
    @else
        <a href="{{ route('locale.switch', 'en') }}">Eng</a>
    @endif

</div>
