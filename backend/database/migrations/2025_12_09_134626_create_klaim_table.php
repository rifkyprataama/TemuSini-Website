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
        Schema::create('klaim', function (Blueprint $table) {
            $table->id('id_klaim'); // Primary Key
            
            // FK ke laporan
            $table->foreignId('id_laporan')->constrained('laporan', 'id_laporan')->onDelete('cascade');
            
            // FK ke pengguna (si pengklaim)
            $table->foreignId('id_pengguna')->constrained('pengguna', 'id_pengguna')->onDelete('cascade');
            
            // FK ke admin (verifier), nullable karena saat awal klaim belum ada admin yg verifikasi
            $table->foreignId('id_admin')->nullable()->constrained('admin', 'id_admin');
            
            $table->date('tanggal_klaim');
            $table->text('deskripsi_bukti');
            $table->string('file_bukti')->nullable();
            $table->string('status_klaim'); // 'Pending', 'Approved', 'Rejected'
            $table->text('catatan_verifikasi')->nullable();
            $table->timestamp('waktu_respon_klaim')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('klaim');
    }
};