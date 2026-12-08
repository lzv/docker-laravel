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
        Schema::create('pages', function (Blueprint $table) {
            $table->string("patch", 190)->primary();
            $table->text("keywords");
            $table->text("keywords_en");
            $table->text("description");
            $table->text("description_en");
            $table->string("title", 255);
            $table->string("title_en", 255);
            $table->longText("text");
            $table->longText("text_en");
            $table->integer("view_counter", unsigned: true)->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pages');
    }
};
