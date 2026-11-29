<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Contracts\Http\Kernel;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('middleware:global', function (Kernel $kernel) {
    /** @var \Illuminate\Foundation\Http\Kernel $kernel */
    $this->table(['Global Middleware'], array_map(fn ($m) => [$m], $kernel->getGlobalMiddleware()));
})->purpose('Показать список глобальных middleware');
