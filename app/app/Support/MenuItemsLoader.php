<?php

namespace App\Support;

use Illuminate\Container\Attributes\Singleton;
use App\Models\MainMenu;
use Illuminate\Database\Eloquent\Collection;
use Closure;

/** 
 * Класс для загрузки пунктов меню для верхнего меню и левого меню без дублирования запросов к БД.
 */
#[Singleton]
class MenuItemsLoader
{
    private Collection $models;

    public function __construct()
    {
        $this->models = MainMenu::orderBy('sort_order', 'asc')
            ->get()
            ->toTree('id', 'parent_id', 'children');

        $this->resolveActive();
    }

    private function resolveActive()
    {
        (function (Collection $list, int $level): bool{

            $is_active = false;
            $self = Closure::getCurrent();

            foreach ($list as $item)
            {
                $sub_active = $item->children->isNotEmpty() ? $self($item->children, $level + 1) : false;

                if ($sub_active) {
                    if ($level == 0) {
                        $item->is_active = true;
                    }
                } else if ($item->is_current_page) {
                    $item->is_active = $sub_active = true;
                }

                if ($sub_active) {
                    $is_active = true;
                }
            }

            return $is_active;

        })($this->models, 0);
    }

    public function getChildrenOfTopActive(): Collection
    {
        foreach ($this->models as $item) {
            if ($item->is_active) {
                return $item->children;
            }
        }

        return Collection::make();
    }

    public function getAll(): Collection
    {
        return $this->models;
    }
}
