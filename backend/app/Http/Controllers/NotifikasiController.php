<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Klaim;
use App\Models\Chatroom;

class NotifikasiController extends Controller
{
    // === 1. LIST NOTIFIKASI ===
    public function index(Request $request)
    {
        $userId = $request->user()->id_pengguna;
        $notifikasi = [];

        // A. Notifikasi Klaim
        $klaimSelesai = Klaim::with('laporan')
            ->where('id_pengguna', $userId)
            ->whereIn('status_klaim', ['Approved', 'Rejected'])
            ->orderBy('waktu_respon_klaim', 'desc')
            ->get();

        foreach ($klaimSelesai as $k) {
            $refId = 'k-' . $k->id_klaim;
            $pesan = $k->status_klaim == 'Approved' 
                ? "Selamat! Klaim barang '{$k->laporan->nama_barang}' disetujui."
                : "Maaf, klaim barang '{$k->laporan->nama_barang}' ditolak.";
            
            $isRead = DB::table('notifikasi')
                ->where('id_pengguna', $userId)
                ->where('ref_id', $refId)
                ->value('is_read') ?? 0;

            $notifikasi[] = [
                'id' => $refId, // ID Unik (String)
                'judul' => 'Status Klaim Update',
                'pesan' => $pesan,
                'tipe' => $k->status_klaim == 'Approved' ? 'success' : 'danger',
                'link' => '/chat-list',
                'created_at' => $k->waktu_respon_klaim,
                'is_read' => (boolean)$isRead
            ];
        }

        // B. Notifikasi Chat
        $chats = Chatroom::with(['klaim.laporan'])
            ->where('id_pengguna', $userId)
            ->orWhereHas('klaim', function($q) use ($userId) {
                $q->where('id_pengguna', $userId);
            })
            ->get();

        foreach ($chats as $c) {
            $refId = 'c-' . $c->id_chatroom;
            $namaBarang = $c->klaim->laporan->nama_barang ?? 'Barang';
            
            $isRead = DB::table('notifikasi')
                ->where('id_pengguna', $userId)
                ->where('ref_id', $refId)
                ->value('is_read') ?? 0;

            $notifikasi[] = [
                'id' => $refId,
                'judul' => 'Obrolan Aktif',
                'pesan' => "Ruang obrolan untuk '{$namaBarang}' telah terbuka.",
                'tipe' => 'info',
                'link' => '/chat/' . $c->id_chatroom,
                'created_at' => $c->waktu_dibuat,
                'is_read' => (boolean)$isRead
            ];
        }

        // Sorting
        usort($notifikasi, function ($a, $b) {
            return strtotime($b['created_at']) - strtotime($a['created_at']);
        });

        return response()->json(['data' => $notifikasi]);
    }

    // === 2. TANDAI SATU DIBACA (Saat diklik) ===
    public function markOneRead(Request $request, $id)
    {
        $userId = $request->user()->id_pengguna;

        // Gunakan updateOrInsert: Jika belum ada -> Buat. Jika ada -> Update.
        DB::table('notifikasi')->updateOrInsert(
            ['id_pengguna' => $userId, 'ref_id' => $id],
            ['is_read' => 1, 'updated_at' => now()]
        );

        return response()->json(['message' => 'Ditandai dibaca']);
    }

    // === 3. TANDAI SEMUA DIBACA ===
    public function markAllRead(Request $request)
    {
        $userId = $request->user()->id_pengguna;
        
        // Panggil logic index untuk dapatkan semua ID notifikasi saat ini
        // (Cara cepat: Loop di frontend dan panggil markOneRead, TAPI lebih baik di backend untuk performa)
        
        // Disini kita akan insert manual semua ID yang mungkin belum ada di tabel notifikasi
        // Ini solusi 'brute force' yang aman untuk notifikasi dinamis
        
        // A. Ambil ID Klaim
        $klaimIds = Klaim::where('id_pengguna', $userId)
            ->whereIn('status_klaim', ['Approved', 'Rejected'])
            ->pluck('id_klaim');
            
        foreach($klaimIds as $kId) {
            DB::table('notifikasi')->updateOrInsert(
                ['id_pengguna' => $userId, 'ref_id' => 'k-' . $kId],
                ['is_read' => 1, 'updated_at' => now()]
            );
        }

        // B. Ambil ID Chat
        $chatIds = Chatroom::where('id_pengguna', $userId)
            ->orWhereHas('klaim', function($q) use ($userId) {
                $q->where('id_pengguna', $userId);
            })->pluck('id_chatroom');

        foreach($chatIds as $cId) {
            DB::table('notifikasi')->updateOrInsert(
                ['id_pengguna' => $userId, 'ref_id' => 'c-' . $cId],
                ['is_read' => 1, 'updated_at' => now()]
            );
        }

        return response()->json(['message' => 'Semua ditandai dibaca']);
    }
}