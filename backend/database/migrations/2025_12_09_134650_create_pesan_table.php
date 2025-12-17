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
        Schema::create('pesan', function (Blueprint $table) {
            $table->id('id_pesan'); // Primary Key
            
            // FK ke chatroom
            $table->foreignId('id_chatroom')->constrained('chatroom', 'id_chatroom')->onDelete('cascade');
            
            // FK ke pengguna (pengirim pesan)
            $table->foreignId('id_pengguna')->constrained('pengguna', 'id_pengguna');
            
            $table->timestamp('stempel_waktu')->useCurrent();
            $table->text('isi_pesan');
            $table->string('status_moderasi')->default('aman');
            $table->boolean('dibaca')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pesan');
    }
};