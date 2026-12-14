<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Arr;

#[Table(name: "images", timestamps: false)]
#[Fillable(['name', 'title'])]
class Image extends Model
{
    protected const string PUBLIC_STORAGE_PATH = "images";
    protected const string URL_STORAGE_PATH = "images";

    private function makeUrlAttribute(string $column): Attribute
    {
        return Attribute::get(function () use ($column): ?string {
            return filled($this->$column) ? Storage::disk('public')->url(static::URL_STORAGE_PATH.'/'.$this->$column) : null;
        })->shouldCache();
    }

    protected function url150(): Attribute
    {
        return $this->makeUrlAttribute('f_150');
    }

    protected function url700(): Attribute
    {
        return $this->makeUrlAttribute('f_700');
    }

    protected function urlOriginal(): Attribute
    {
        return $this->makeUrlAttribute('f_original');
    }

    // Удаление старых картинок при обновлении или удалении записи БД.
    // В модели меняются либо все картинки, либо ни одной. Но для гибкости проверяем их индивидуально.
    private function cleanOnUpdateOrDelete(bool $on_update): void
    {
        // getPrevious() возвращает только измененные поля.
        $files = Arr::only(
            $on_update ? $this->getPrevious() : $this->getOriginal(),
            ['f_150', 'f_700', 'f_original']
        );
        $files = array_map(fn ($v): string => (string) $v, $files);

        // Проверка входных данных. Строки не могут быть пустые, должны быть допустимыми именами файлов, и не могут быть "." и "..".
        // Цель проверки - избежать деструктивных действий при неверных входных данных, например, удаления каталога вместо файла.
        $files = array_filter($files, fn ($v) => ! str_contains($v, '/') && ! str_contains($v, "\0") && ! in_array($v, ['', '.', '..']));

        if (empty($files)) {
            return;
        }

        $files = array_map(fn ($v) => static::PUBLIC_STORAGE_PATH."/".$v, $files);

        DB::afterCommit(function () use ($files): void {
            Storage::disk('public')->delete($files);
        });
    }

    protected static function booted(): void
    {
        static::deleted(static function (self $image) {
            $image->cleanOnUpdateOrDelete(false);
        });

        static::updated(static function (self $image) {
            $image->cleanOnUpdateOrDelete(true);
        });
    }
}
