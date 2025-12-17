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
        Schema::create('chatroom', function (Blueprint $table) {
            $table->id('id_chatroom'); // Primary Key
            
            // FK ke klaim
            $table->foreignId('id_klaim')->constrained('klaim', 'id_klaim')->onDelete('cascade');
            
            // FK ke pengguna (salah satu pihak dalam chat)
            $table->foreignId('id_pengguna')->constrained('pengguna', 'id_pengguna'); 
            
            $table->timestamp('waktu_dibuat')->useCurrent();
            $table->string('status_chat'); // 'Active', 'Archived'
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chatroom');
    }
};