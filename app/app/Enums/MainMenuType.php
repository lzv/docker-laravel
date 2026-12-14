<?php

namespace App\Enums;

enum MainMenuType: string
{
    case Url = 'u';
    case Route = 'r';
    case Header = 'h';

    public function label(): string
    {
        return match ($this) {
            self::Url => __("Прямой url"),
            self::Route => __("Маршрут"),
            self::Header => __("Заголовок без ссылки"),
        };
    }
}
