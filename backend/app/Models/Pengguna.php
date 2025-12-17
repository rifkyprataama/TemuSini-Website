<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Pengguna extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'pengguna';
    protected $primaryKey = 'id_pengguna';

    protected $fillable = [
        'nim_nip', 'nama_lengkap', 'email', 'kata_sandi', 'unit_terkait', 'tanggal',
    ];

    public function getAuthPassword() {
        return $this->kata_sandi;
    }

    // === RELASI LENGKAP ===
    public function laporan() {
        return $this->hasMany(Laporan::class, 'id_pengguna', 'id_pengguna');
    }

    public function klaim() {
        return $this->hasMany(Klaim::class, 'id_pengguna', 'id_pengguna');
    }

    public function chatroom() {
        return $this->hasMany(Chatroom::class, 'id_pengguna', 'id_pengguna');
    }

    public function pesan() {
        return $this->hasMany(Pesan::class, 'id_pengguna', 'id_pengguna');
    }

    // Relasi ke Tabel Pengujian (Tabel ke-7)
    public function pengujian() {
        return $this->hasMany(Pengujian::class, 'id_pengguna', 'id_pengguna');
    }
}