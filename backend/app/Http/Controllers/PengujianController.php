<?php

namespace App\Http\Controllers;

use App\Models\Pengujian;
use Illuminate\Http\Request;

class PengujianController extends Controller
{
    public function store(Request $request)
    {
        // Validasi input
        $request->validate([
            'waktu_tugas' => 'required',       // Misal: "120 detik"
            'tingkat_kesalahan' => 'required|integer',
            'skor_sus' => 'required|integer|min:0|max:100',
            'skor_seq' => 'required|integer|min:1|max:7',
            'catatan' => 'nullable|string'
        ]);

        // Simpan ke database
        $pengujian = Pengujian::create([
            'id_pengguna' => $request->user()->id_pengguna,
            'waktu_tugas' => $request->waktu_tugas,
            'tingkat_kesalahan' => $request->tingkat_kesalahan,
            'skor_sus' => $request->skor_sus,
            'skor_seq' => $request->skor_seq,
            'catatan' => $request->catatan
        ]);

        return response()->json([
            'message' => 'Terima kasih! Data evaluasi berhasil disimpan.',
            'data' => $pengujian
        ], 201);
    }
}