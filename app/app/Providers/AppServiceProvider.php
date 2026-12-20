<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Uri;
use Illuminate\Support\Str;
use Closure;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        if ($this->app->environment('local') && class_exists(\Laravel\Telescope\TelescopeServiceProvider::class)) {
            $this->app->register(\Laravel\Telescope\TelescopeServiceProvider::class);
            $this->app->register(TelescopeServiceProvider::class);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Вывод ошибки, если не в окружении production используется ленивая загрузка.
        Model::preventLazyLoading(! $this->app->environment("production"));
        // Вывод ошибки, если не в окружении production отбрасывается атрибут при массовом присваивании.
        Model::preventSilentlyDiscardingAttributes(! $this->app->environment("production"));
        // Вывод ошибки, если не в окружении production в модели читается отсутствующий атрибут.
        Model::preventAccessingMissingAttributes(! $this->app->environment("production"));

        $this->addToTreeCollectionMethod();

        $this->addIsMatchUrlRequestMethod();
    }

    private function addToTreeCollectionMethod()
    {
        // Преобразуем плоский массив (ассоциативный или моделей) в иерархический.
        // Возвращается экземпляр обычной или Eloquent коллекции в зависимости от того, с какого экземпляра вызван метод.
        // Для верхних записей значение $parentKey должно быть null, а не 0 или что-то другое.
        // Метод toTree не предназначен для статического вызова.
        Collection::macro('toTree', function (string $idKey = 'id', string $parentKey = 'parent_id', string $childrenKey = 'children'): Collection {

            // Группируем по $parentKey. Элементы с $parentKey = null будут иметь ключ ''.
            $grouped = $this->groupBy($parentKey);

            // Рекурсивная функция сборки ветки
            return (function ($parentId) use ($grouped, $idKey, $childrenKey) {
                /** @var Collection $this */

                $self = Closure::getCurrent();

                return ($grouped->get($parentId) ?? $this->newInstance())
                    ->map(function ($item) use ($self, $idKey, $childrenKey) {

                        $children = $self($item[$idKey]);

                        if ($item instanceof Model) {
                            $item->setRelation($childrenKey, $children);
                        } else {
                            $item[$childrenKey] = $children;
                        }

                        return $item;
                    });

            })("");
        });
    }

    private function addIsMatchUrlRequestMethod()
    {
        // Возвращает true, если path из указанного url совпадает с path экземпляра запроса, 
        // и все get-параметры в указанном url присутствуют в экземпляре запроса с теми же значениями. 
        // Иначе возвращает false. Метод нельзя вызывать статически.
        Request::macro('isMatchUrl', function (string $targetUrl): bool {

            $targetUrl = trim($targetUrl);

            if (strlen($targetUrl) == 0) {
                return false;
            }

            if (str_starts_with($targetUrl, '//')) {
                $targetUrl = 'https:'.$targetUrl;
            } else if (str_starts_with($targetUrl, '/')) {
                $targetUrl = 'https://example.com'.$targetUrl;
            }

            if (! Str::isUrl($targetUrl, ['http', 'https'])) {
                return false;
            }

            $target = Uri::of($targetUrl);
            $current = Uri::of($this->fullUrl());

            if (trim($target->path(), '/') !== trim($current->path(), '/')) {
                return false;
            }

            // Превращаем вложенные массивы в плоские с dot-нотацией для простого сравнения.
            // В полученных массивах могут быть пустые массивы в качестве элементов.
            $targetQuery = Arr::dot($target->query()->all());
            $currentQuery = Arr::dot($current->query()->all());

            foreach ($targetQuery as $key => $value) {

                if (! array_key_exists($key, $currentQuery)) {
                    return false;
                }

                // Защита от преобразования массива в строку. Здесь могут быть только пустые массивы.
                if (is_array($value) || is_array($currentQuery[$key])) {
                    if ($value !== $currentQuery[$key]) {
                        return false;
                    }
                    continue;
                }

                if ((string) $currentQuery[$key] !== (string) $value) {
                    return false;
                }
            }

            return true;
        });
    }
}
