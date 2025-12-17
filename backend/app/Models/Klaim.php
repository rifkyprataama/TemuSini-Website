<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Klaim extends Model
{
    use HasFactory;

    protected $table = 'klaim';
    protected $primaryKey = 'id_klaim';

    protected $fillable = [
        'id_laporan', 'id_pengguna', 'id_admin', 'tanggal_klaim',
        'deskripsi_bukti', 'file_bukti', 'status_klaim',
        'catatan_verifikasi', 'waktu_respon_klaim'
    ];

    // === RELASI LENGKAP ===
    public function laporan() {
        return $this->belongsTo(Laporan::class, 'id_laporan', 'id_laporan');
    }

    public function pengguna() {
        return $this->belongsTo(Pengguna::class, 'id_pengguna', 'id_pengguna');
    }

    public function admin() {
        return $this->belongsTo(Admin::class, 'id_admin', 'id_admin');
    }

    public function chatroom() {
        return $this->hasOne(Chatroom::class, 'id_klaim', 'id_klaim');
    }
}