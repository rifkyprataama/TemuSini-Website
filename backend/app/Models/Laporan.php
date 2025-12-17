<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Laporan extends Model
{
    use HasFactory;

    protected $table = 'laporan';
    protected $primaryKey = 'id_laporan';

    // 👇 PENTING: Daftarkan semua kolom agar bisa di-input via Controller
    protected $fillable = [
        'id_pengguna',
        'jenis_laporan',
        'nama_barang',
        'deskripsi_publik',
        'deskripsi_privat',
        'kategori_barang',
        'lokasi',
        'tanggal_laporan',
        'foto_barang',
        'status_laporan',       // <--- Wajib ada
        'tanggal_kedaluwarsa'
    ];

    // Relasi ke Pengguna
    public function pengguna()
    {
        return $this->belongsTo(Pengguna::class, 'id_pengguna', 'id_pengguna');
    }
}