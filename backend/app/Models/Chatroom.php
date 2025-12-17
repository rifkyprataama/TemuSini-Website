<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Chatroom extends Model
{
    use HasFactory;

    protected $table = 'chatroom';
    protected $primaryKey = 'id_chatroom';
    public $timestamps = false; 

    protected $fillable = ['id_klaim', 'id_pengguna', 'status_chat', 'waktu_dibuat'];

    // === RELASI LENGKAP ===
    public function klaim() {
        return $this->belongsTo(Klaim::class, 'id_klaim', 'id_klaim');
    }
    
    // Relasi ke User pemilik room (Penemu)
    public function pengguna() {
        return $this->belongsTo(Pengguna::class, 'id_pengguna', 'id_pengguna');
    }

    public function pesan() {
        return $this->hasMany(Pesan::class, 'id_chatroom', 'id_chatroom');
    }
}