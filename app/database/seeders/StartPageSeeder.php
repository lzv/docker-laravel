<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Console\View\Components\Factory;

class StartPageSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $print_info = function ($message, $type = "info") {
            if ($this->command) {
                new Factory($this->command->getOutput())->$type($message);
            }
        };

        if (DB::table('pages')->doesntExist()) {
            DB::table('pages')->insert([
                "patch" => "index",
                "keywords" => "",
                "keywords_en" => "",
                "description" => "Главная страница сайта",
                "description_en" => "Home page of the site",
                "title" => "Добро пожаловать",
                "title_en" => "Welcome",
                "text" => "<h1>Добро пожаловать</h1><p>Это главная страница сайта.</p>",
                "text_en" => "<h1>Welcome</h1><p>This is the main page of the site.</p>",
            ]);
            $print_info("Добавлена стартовая страница сайта", "success");
        } else {
            $print_info("В таблице pages уже есть записи, стартовая страница не добавлена", "warn");
        }
    }
}
