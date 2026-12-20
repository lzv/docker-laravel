<?php

namespace App\View\Components;

use Closure;
use Illuminate\Contracts\View\View;
use Illuminate\View\Component;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use App\Support\MenuItemsLoader;

class LeftMenu extends Component
{
    public EloquentCollection $items;

    public function __construct(MenuItemsLoader $loader)
    {
        $this->items = $loader->getChildrenOfTopActive();
    }

    public function render(): View|Closure|string
    {
        return view('components.left-menu');
    }
}
