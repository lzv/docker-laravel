@props(['class', 'message'])

<div role="alert" class="alert {{ $class }} mt-2.5">

    @switch($class)
        @case('alert-success')
            <x-icons.success />
        @break

        @case('alert-error')
            <x-icons.error />
        @break

        @default
    @endswitch

    <span>{{ $message }}</span>

    <button type="button" onclick="this.parentElement.remove()" class="btn btn-xs btn-circle btn-ghost ml-auto hover:bg-black/15 transition-colors"
        aria-label="Закрыть">
        <svg xmlns="http://w3.org" class="h-4 w-4" fill="none" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
    </button>

</div>
