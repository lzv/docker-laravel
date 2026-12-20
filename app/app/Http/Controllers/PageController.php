<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Page;

class PageController extends Controller
{
    public function index()
    {
        $model = Page::findOrFail('index');
        $model->increment('view_counter');

        return view('page', [
            'page' => $model,
            'show_left_menu' => false
        ]);
    }

    public function page(Page $page)
    {
        $page->increment('view_counter');

        return view('page', [
            'page' => $page,
            'show_left_menu' => true
        ]);
    }
}
