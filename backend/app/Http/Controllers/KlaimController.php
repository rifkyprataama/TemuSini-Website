<?php

namespace App\Http\Controllers;

use App\Models\Klaim;
use App\Models\Laporan;
use App\Models\Chatroom;
use Illuminate\Http\Request;

class KlaimController extends Controller
{
    // === 1. AJUKAN KLAIM BARU (Oleh Pengguna) ===
    public function store(Request $request)
    {
        $request->validate([
            'id_laporan' => 'required|exists:laporan,id_laporan',
            'deskripsi_bukti' => 'required',
            'file_bukti' => 'nullable|image|max:2048',
        ]);

        $sudahKlaim = Klaim::where('id_laporan', $request->id_laporan)
            ->where('id_pengguna', $request->user()->id_pengguna)
            ->exists();

        if ($sudahKlaim) {
            return response()->json(['message' => 'Anda sudah mengajukan klaim untuk barang ini'], 400);
        }

        $pathBukti = null;
        if ($request->hasFile('file_bukti')) {
            $pathBukti = $request->file('file_bukti')->store('bukti_klaim', 'public');
        }

        $klaim = Klaim::create([
            'id_laporan' => $request->id_laporan,
            'id_pengguna' => $request->user()->id_pengguna,
            'tanggal_klaim' => now(), // Pastikan kolom di DB tipe DATETIME
            'deskripsi_bukti' => $request->deskripsi_bukti,
            'file_bukti' => $pathBukti,
            'status_klaim' => 'Pending',
        ]);

        return response()->json([
            'message' => 'Klaim berhasil diajukan. Tunggu verifikasi admin.',
            'data' => $klaim
        ], 201);
    }

    // === 2. VERIFIKASI KLAIM (Oleh Admin) ===
    public function verifikasi(Request $request, $id_klaim)
    {
        $request->validate([
            'status_klaim' => 'required|in:Approved,Rejected',
            'catatan_verifikasi' => 'nullable'
        ]);

        $klaim = Klaim::with('laporan')->find($id_klaim);
        if (!$klaim) return response()->json(['message' => 'Klaim tidak ditemukan'], 404);

        // Update Data Klaim
        $klaim->update([
            'status_klaim' => $request->status_klaim,
            'catatan_verifikasi' => $request->catatan_verifikasi,
            'id_admin' => $request->user()->id_admin ?? 1,
            'waktu_respon_klaim' => now()
        ]);

        // LOGIKA BARU: JIKA APPROVED -> STATUS LAPORAN JADI 'Proses'
        if ($request->status_klaim == 'Approved') {
            
            // 1. Ubah status laporan jadi 'Proses' agar hilang dari dashboard publik
            // (Asumsi dashboard memfilter status 'Open')
            $klaim->laporan->update(['status_laporan' => 'Proses']);
            
            // 2. Cek apakah room sudah ada (biar tidak duplikat)
            $existingRoom = Chatroom::where('id_klaim', $klaim->id_klaim)->first();
            
            if (!$existingRoom) {
                // 3. Buat Room Chat Baru
                Chatroom::create([
                    'id_klaim' => $klaim->id_klaim,
                    'id_pengguna' => $klaim->laporan->id_pengguna, // Pemilik laporan (Penemu)
                    'status_chat' => 'Active',
                    'waktu_dibuat' => now()
                ]);
            }
        }

        return response()->json([
            'message' => 'Status klaim diperbarui. Chatroom dibuat jika Approved.',
            'data' => $klaim
        ]);
    }

    // === 3. LIHAT KLAIM SAYA (History) ===
    public function riwayatSaya(Request $request)
    {
        $klaim = Klaim::with('laporan')
            ->where('id_pengguna', $request->user()->id_pengguna)
            ->latest()
            ->get();

        return response()->json(['data' => $klaim]);
    }

    // === 4. ADMIN: AMBIL SEMUA KLAIM PENDING ===
    public function indexAdmin()
    {
        // Ambil klaim status Pending beserta data Pelapor(Penemu) dan Pengklaim
        $klaim = Klaim::with(['pengguna', 'laporan.pengguna'])
            ->where('status_klaim', 'Pending')
            ->orderBy('tanggal_klaim', 'asc') // Yang lama duluan
            ->get();

        return response()->json(['data' => $klaim]);
    }
}