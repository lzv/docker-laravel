<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\Feedback;
use App\Http\Requests\SendMail;

class SiteController extends Controller
{
    public function playKtweb()
    {
        return view('play-ktweb');
    }

    public function playAsteroids()
    {
        return view('play-asteroids');
    }

    public function webglSpace()
    {
        return view('webgl-space');
    }

    /**
     * Форма для отправки сообщения автору сайта. Имя роута create.email.
     */
    public function emailForm()
    {
        return view('email-form');
    }

    /**
     * Отправка письма. Метод вызывается при POST запросе. Имя роута send.email.
     */
    public function sendEmail(SendMail $sendMail)
    {
        Mail::send(new Feedback($sendMail->validated()['message']));
        session()->flash('success', __('Сообщение успешно отправлено.'));

        return to_route('create.email');
    }
}
