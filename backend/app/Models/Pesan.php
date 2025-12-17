<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pesan extends Model
{
    use HasFactory;

    protected $table = 'pesan';
    protected $primaryKey = 'id_pesan';

    protected $fillable = [
        'id_chatroom',
        'id_pengguna',
        'isi_pesan',
        'stempel_waktu',
        'status_moderasi',
    ];

    public $timestamps = false; // Kita pakai stempel_waktu manual

    // === RELASI (PENTING) ===
    public function pengguna()
    {
        return $this->belongsTo(Pengguna::class, 'id_pengguna', 'id_pengguna');
    }

    public function chatroom()
    {
        return $this->belongsTo(Chatroom::class, 'id_chatroom', 'id_chatroom');
    }
}