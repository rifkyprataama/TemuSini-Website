<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Klaim;
use App\Models\Laporan;

class AdminController extends Controller
{
    public function index()
    {
        // 1. STATISTIK
        $stats = [
            'total_laporan' => Laporan::count(),
            'barang_kembali' => Laporan::where('status_laporan', 'Selesai')->count(),
            'verifikasi_pending' => Klaim::where('status_klaim', 'Pending')->count(),
        ];

        // 2. ANTREAN (Pending)
        $pendingKlaim = Klaim::with(['pengguna', 'laporan'])
            ->where('status_klaim', 'Pending')
            ->orderBy('tanggal_klaim', 'asc')
            ->get();

        // 3. RIWAYAT (Yang sudah selesai/barang kembali)
        // Kita ambil Klaim yang Approved DAN Laporannya sudah 'Selesai'
        // Ini untuk menampilkan data Kapan Barang Kembali (Realtime Transaksi)
        $riwayatSelesai = Klaim::with(['pengguna', 'laporan'])
            ->where('status_klaim', 'Approved')
            ->whereHas('laporan', function($q) {
                $q->where('status_laporan', 'Selesai'); // Hanya yang benar-benar sudah kembali
            })
            ->get()
            ->sortByDesc(function($klaim) {
                return $klaim->laporan->updated_at; // Urutkan berdasarkan tanggal barang kembali
            })
            ->values();

        return response()->json([
            'stats' => $stats,
            'antrean' => $pendingKlaim,
            'riwayat' => $riwayatSelesai
        ]);
    }
}