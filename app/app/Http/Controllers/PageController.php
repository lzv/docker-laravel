<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Page;

class PageController extends Controller
{
    public function index()
    {
        return view('page', [
            'page' => Page::findOrFail('index'),
            'show_left_menu' => false
        ]);
    }

    public function page(Page $page)
    {
        return view('page', [
            'page' => $page,
            'show_left_menu' => true
        ]);
    }
}
