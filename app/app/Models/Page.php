<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Attributes\Guarded;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use App\Support\Helper;
use App\Models\Image;
use App\Models\MainMenu;
use App\Enums\MainMenuType;

#[Table(name: "pages", key: "patch", keyType: 'string', incrementing: false, timestamps: false)]
#[Guarded(['view_counter'])]
class Page extends Model
{
    // Локализованное keywords.
    protected function locKeywords(): Attribute
    {
        return Attribute::make(
            get: fn () => Helper::isLocale('ru') || empty($this->keywords_en) ? $this->keywords : $this->keywords_en,
        );
    }

    // Локализованное description.
    protected function locDescription(): Attribute
    {
        return Attribute::make(
            get: fn () => Helper::isLocale('ru') || empty($this->description_en) ? $this->description : $this->description_en,
        );
    }

    // Локализованное title.
    protected function locTitle(): Attribute
    {
        return Attribute::make(
            get: fn () => Helper::isLocale('ru') || empty($this->title_en) ? $this->title : $this->title_en,
        );
    }

    // Локализованное text с замененными тегами.
    protected function locText(): Attribute
    {
        return Attribute::make(
            get: fn () => Helper::isLocale('ru') || empty($this->replaced_text_en) ? $this->replaced_text : $this->replaced_text_en,
        );
    }

    protected function replacedText(): Attribute
    {
        return Attribute::make(
            get: fn () => static::ReplaceTags($this->text),
        )->shouldCache();
    }

    protected function replacedTextEn(): Attribute
    {
        return Attribute::make(
            get: fn () => static::ReplaceTags($this->text_en),
        )->shouldCache();
    }

    static public function ReplaceTags(string $text): string
    {
        return static::ReplaceImages(static::ReplaceLinks($text));
    }

    static private function ReplaceImages(string $text): string
    {
        $matches = [];
        preg_match_all('/\[image#(\d+)\]/u', $text, $matches);

        if (count($matches[1]) == 0) {
            return $text;
        }

        $ids = array_unique(array_map('intval', $matches[1]));
        $images = Image::whereIn('id', $ids)->get()->keyBy('id');

        return preg_replace_callback('/\[image#(\d+)\]/u', function (array $match) use ($images): string {

            $image = $images->get((int) $match[1]);

            if (! $image) {
                return '';
            }

            $src_700 = e($image->url700);
            $src_orig = e($image->url_original);
            $title = e($image->title);

            return "<a href=\"{$src_orig}\" target=\"_blank\" title=\"{$title}\"><img src=\"{$src_700}\" alt=\"{$title}\"></a>";

        }, $text);
    }

    static private function ReplaceLinks(string $text): string
    {
        return preg_replace_callback('/\[link#([^#]+)#([^\]]+)\]/u', function (array $match): string {

            $model = new MainMenu();
            $model->type = MainMenuType::Route;
            $model->url_or_route = $match[2];

            $text = e($match[1]);
            $href = e($model->url);

            return "<a href=\"{$href}\">{$text}</a>";

        }, $text);
    }
}
