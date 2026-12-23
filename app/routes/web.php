<?php

use Illuminate\Support\Facades\Route;
use App\Http\Middleware\SetLocale;
use App\Http\Controllers\PageController;
use App\Http\Controllers\SiteController;

Route::middleware([SetLocale::class])->group(function () {

    Route::get('/', [PageController::class, 'index']);

    Route::get('/page/{page}', [PageController::class, 'page'])->where('page', '[A-Za-z0-9/]+');

    Route::get('/play-ktweb', [SiteController::class, 'playKtweb']);

    Route::get('/play-asteroids', [SiteController::class, 'playAsteroids']);

    Route::get('/webgl-space', [SiteController::class, 'webglSpace']);

    Route::get('/send-email', [SiteController::class, 'emailForm'])->name('create.email');

    Route::post('/send-email', [SiteController::class, 'sendEmail'])->name('send.email');
});

Route::get('/locale/{locale}', function (string $locale) {

    if (in_array($locale, ['ru', 'en'])) {
        session(['locale' => $locale]);
    }

    return back();

})->name('locale.switch');
