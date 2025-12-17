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
        Schema::create('pengujian', function (Blueprint $table) {
            $table->id('id_log'); // Primary Key
            
            // FK ke pengguna yang melakukan tes
            $table->foreignId('id_pengguna')->constrained('pengguna', 'id_pengguna')->onDelete('cascade');
            
            $table->integer('waktu_tugas'); // Satuan detik/menit
            $table->integer('tingkat_kesalahan');
            $table->float('skor_sus'); // System Usability Scale
            $table->float('skor_seq'); // Single Ease Question
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengujian');
    }
};