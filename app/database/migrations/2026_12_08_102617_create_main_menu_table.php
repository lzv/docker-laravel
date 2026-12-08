<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('main_menu', function (Blueprint $table) {
            $table->id();
            $table->string("name", 50)->comment("Название пункта меню, максимум 50 символов");
            $table->string("name_en", 50)->comment("Английское название пункта меню");
            $table->string("url_or_route", 255)->nullable()->comment("Или прямой url, или полный маршрут без начальных и конечных слешей. После маршрута можно через | указать GET параметры, например page/page|id=index|var=val");
            $table->char("type", 1)->default("r")->comment("u - прямой url, r - маршрут, h - заголовок без ссылки");
            $table->integer("sort_order", unsigned: true)->default(100)->comment("Порядок сортировки пунктов, от меньшего к большему");
            $table->foreignId("parent_id")->nullable()->comment("Родительский пункт меню. Если null, то это первый уровень меню");

            $table->index('sort_order', name: "sort_index");
            $table->foreign('parent_id', name: "parent_id_index")->references('id')->on('main_menu')->cascadeOnUpdate()->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('main_menu', function (Blueprint $table) {
            $table->dropForeign('parent_id_index');
            $table->dropIndex('parent_id_index');
            $table->dropIndex('sort_index');
        });

        Schema::dropIfExists('main_menu');
    }
};
