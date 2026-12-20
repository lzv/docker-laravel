<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Route;
use App\Enums\MainMenuType;
use App\Support\Helper;

#[Table(name: "main_menu", timestamps: false)]
#[Guarded(['id'])]
class MainMenu extends Model
{
    // Заполняется отдельно после запроса модели из БД.
    public bool $is_active = false;

    protected function casts(): array
    {
        return [
            'type' => MainMenuType::class,
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(static::class, 'parent_id', 'id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(static::class, 'parent_id', 'id');
    }

    // Локализованное name.
    protected function locName(): Attribute
    {
        return Attribute::make(
            get: fn () => Helper::isLocale('ru') ? $this->name : $this->name_en,
        );
    }

    // true, если пункт меню указывает на текущую страницу, иначе false. Дочерние пункты не учитываются.
    protected function isCurrentPage(): Attribute
    {
        return Attribute::make(
            get: function (): bool {

                if ($this->type == MainMenuType::Header) {
                    return false;
                }

                if ($this->type == MainMenuType::Route) {
                    return $this->isCurrentRoute();
                }

                if ($this->type == MainMenuType::Url) {
                    return request()->isMatchUrl($this->url_or_route);
                }

                return false;
            },
        )->shouldCache();
    }

    protected function url(): Attribute
    {
        return Attribute::make(
            get: function (): ?string {

                if ($this->type == MainMenuType::Header) {
                    return null;
                }

                if ($this->type == MainMenuType::Url) {
                    return $this->url_or_route;
                }

                if ($this->type == MainMenuType::Route) {
                    return $this->urlFromRoute();
                }

                return null;
            }
        );
    }

    private function isCurrentRoute()
    {
        $route = Route::current();
        $data = $this->parseRoute();

        if (! $route || ! $data || $route->getActionName() !== implode('@', $data['controller-and-action'])) {
            return false;
        }

        foreach ($route->parameterNames() as $name) {
            if (! array_key_exists($name, $data['params']) || $route->originalParameter($name) != $data['params'][$name]) {
                return false;
            }
            unset($data['params'][$name]);
        }

        foreach ($data['params'] as $key => $value) {
            if (request()->query($key) != $value) {
                return false;
            }
        }

        return true;
    }

    // Только для экземпляра с маршрутом.
    private function parseRoute(): ?array
    {
        if (! preg_match('/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+(?:\|[a-zA-Z0-9_-]+=[^|]+)*$/', $this->url_or_route)) {
            return null;
        }

        $parts = explode('|', $this->url_or_route);
        [$controller, $method] = explode('/', array_shift($parts));

        $result = [
            'controller-and-action' => ['App\\Http\\Controllers\\'.Str::studly($controller).'Controller', Str::camel($method)],
            'params' => [],
        ];

        foreach ($parts as $part) {
            if (str_contains($part, '=')) {
                [$key, $value] = explode('=', $part, 2);
                $result['params'][$key] = $value;
            }
        }

        return $result;
    }

    // Только для экземпляра с маршрутом.
    private function urlFromRoute(): string
    {
        $route = $this->parseRoute();

        if ($route == null) {
            return '';
        }

        try {
            $result = action($route['controller-and-action'], $route['params'], false);

        } catch (\Throwable $e) {

            if (! app()->isProduction()) {
                throw $e;
            }

            $result = '';
        }

        return $result;
    }
}
