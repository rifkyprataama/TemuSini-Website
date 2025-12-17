<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\LaporanController;
use App\Http\Controllers\KlaimController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\PengujianController; // <--- Import di paling atas
use App\Http\Controllers\NotifikasiController; // <--- Import di atas
use App\Http\Controllers\AdminController;

/*
|--------------------------------------------------------------------------
| API Routes "TemuSini"
|--------------------------------------------------------------------------
*/

// === 1. PUBLIC ROUTES (Tidak perlu Login) ===
// Registrasi & Login
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Melihat & Mencari Barang (Agar orang yang nemu/hilang bisa cek dulu tanpa login)
Route::get('/laporan', [LaporanController::class, 'index']); 
Route::get('/laporan/{id}', [LaporanController::class, 'show']);


// === 2. PROTECTED ROUTES (Wajib Login / Punya Token) ===
Route::middleware('auth:sanctum')->group(function () {
    
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user(); // Cek data diri sendiri
    });

    // Manajemen Laporan (Create & Matching)
    Route::post('/laporan', [LaporanController::class, 'store']); // Lapor barang
    Route::get('/laporan/{id}/matches', [LaporanController::class, 'getMatches']); // Cek kecocokan

    // Manajemen Klaim
    Route::post('/klaim', [KlaimController::class, 'store']); // Ajukan klaim
    Route::get('/klaim/saya', [KlaimController::class, 'riwayatSaya']); // History klaim saya
    Route::put('/klaim/{id}/verifikasi', [KlaimController::class, 'verifikasi']); // Admin verifikasi

    // Manajemen Chat (Privasi & Moderasi)
    Route::get('/chat', [ChatController::class, 'index']); // List chatroom
    Route::get('/chat/{id}', [ChatController::class, 'show']); // Isi chat
    Route::post('/chat/{id}', [ChatController::class, 'store']); // Kirim pesan
    Route::post('/chat/create', [ChatController::class, 'createRoom']); // Buat room manual (opsional)

    Route::post('/pengujian', [PengujianController::class, 'store']);
    Route::get('/notifikasi', [NotifikasiController::class, 'index']);
    Route::get('/admin/klaim-pending', [KlaimController::class, 'indexAdmin']);
    Route::put('/chat/{id}/close', [ChatController::class, 'markAsDone']);
    Route::put('/notifikasi/read-all', [NotifikasiController::class, 'markAllRead']);
    Route::put('/notifikasi/{id}/read', [NotifikasiController::class, 'markOneRead']); // <--- TAMBAHKAN INI
    Route::get('/chat/unread/count', [ChatController::class, 'unreadCount']);
    Route::get('/admin/dashboard', [AdminController::class, 'index']);

});