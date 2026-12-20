<?php

namespace App\Support;

use Illuminate\Support\Str;

class Helper
{
    // Проверяет, начинается ли локаль с указанных символов, независимо от регистра.
    public static function isLocale(string $loc): bool
    {
        return Str::startsWith(Str::lower(app()->getLocale()), Str::lower($loc));
    }
}
