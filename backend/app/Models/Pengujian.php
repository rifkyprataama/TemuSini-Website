<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pengujian extends Model
{
    use HasFactory;

    protected $table = 'pengujian';
    
    // Sesuai screenshot phpMyAdmin Anda, Primary Key-nya adalah 'id_log'
    protected $primaryKey = 'id_log'; 

    protected $fillable = [
        'id_pengguna',
        'waktu_tugas',        // Lama pengerjaan (misal: "05:00" atau detik)
        'tingkat_kesalahan',  // Jumlah error (misal: 2)
        'skor_sus',           // System Usability Scale (0-100)
        'skor_seq',           // Single Ease Question (1-7)
        'catatan'             // Feedback kualitatif
    ];

    // === RELASI ===
    // Pengujian ini dilakukan oleh siapa?
    public function pengguna()
    {
        return $this->belongsTo(Pengguna::class, 'id_pengguna', 'id_pengguna');
    }
}