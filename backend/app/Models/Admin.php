<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'admin';
    protected $primaryKey = 'id_admin';

    protected $fillable = ['nama_admin', 'email_admin', 'kata_sandi', 'unit_terkait'];

    public function getAuthPassword() {
        return $this->kata_sandi;
    }

    // === RELASI LENGKAP ===
    public function klaimDiverifikasi() {
        return $this->hasMany(Klaim::class, 'id_admin', 'id_admin');
    }
}