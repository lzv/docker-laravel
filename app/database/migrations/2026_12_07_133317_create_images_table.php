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
        Schema::create('images', function (Blueprint $table) {
            $table->id();
            $table->string("f_150", 36)->comment("Имя файла картинки шириной 150px или меньше");
            $table->string("f_700", 36)->comment("Имя файла картинки шириной 700px или меньше");
            $table->string("f_original", 36)->comment("Имя файла оригинальной картинки без изменения размера");
            $table->string("name", 255)->comment("Название картинки для служебных целей");
            $table->string("title", 255)->nullable(true)->comment("Публичное описание картинки, title и alt, и возможно подпись под картинкой");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('images');
    }
};
