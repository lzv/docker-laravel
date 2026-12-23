<x-layouts.main title="{{ __('Отправка сообщения автору сайта') }}" :show_left_menu="false" :prose="false">

    <h1 class="text-[2.25rem] mt-3.75 mb-6.5 leading-[1.1]">{{ __('Отправка сообщения автору сайта') }}</h1>

    @session('success')
        <x-alert class="alert-success" :message="$value" />
    @endsession

    @if ($errors->any())
        @foreach ($errors->all() as $error)
            <x-alert class="alert-error" :message="$error" />
        @endforeach
    @endif

    <form action="{{ route('send.email', [], false) }}" method="post" class="mt-2">
        @csrf

        <input type="checkbox" name="bot_check" value="on" hidden @checked(old('bot_check')) class="checkbox checkbox-sm before:duration-0 before:delay-0" />

        <fieldset class="fieldset group">
            <label class="label font-bold text-sm text-site-text-color group-has-required:after:content-['*'] group-has-required:after:text-red-500">
                <input type="checkbox" name="check1" required value="on" @checked(old('check1'))
                    class="checkbox checkbox-sm before:duration-0 before:delay-0 validator" />
                {{ __('Отметьте, если вы не робот') }}
            </label>
            <p
                class="validator-hint {{ $errors->has('check1') ? 'visible' : 'hidden group-has-user-invalid:block group-has-user-invalid:visible' }} text-sm mt-0 text-red-500">
                @if ($errors->has('check1'))
                    {{ $errors->first('check1') }}
                @else
                    {{ __('Пожалуйста, отметьте галочку, что вы не робот.') }}
                @endif
            </p>
        </fieldset>

        <fieldset class="fieldset group mt-2">
            <legend class="fieldset-legend text-sm group-has-required:after:content-['*'] group-has-required:after:text-red-500">{{ __('Сообщение') }}:</legend>
            <textarea name="message" required minlength="10" maxlength="1000" class="textarea textarea-neutral h-24 validator" placeholder="Type here">{{ old('message') }}</textarea>
            <p class="label ml-7 mb-1 leading-[1.1]">{{ __('От 10 до 1000 символов.') }}</p>
            <p class="validator-hint {{ $errors->has('message') ? 'visible' : 'hidden' }} text-sm mt-0 text-red-500">
                @if ($errors->has('message'))
                    {{ $errors->first('message') }}
                @else
                    {{ __('Сообщение должно быть от 10 до 1000 символов.') }}
                @endif
            </p>
        </fieldset>

        <p class="mt-3"><button class="btn btn-sm btn-success text-sm font-normal">{{ __('Отправить') }}</button></p>

    </form>

</x-layouts.main>
