<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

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

    public function sendEmail()
    {
        return "send-email";
    }
}
