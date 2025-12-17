<?php

namespace App\Http\Controllers;

use App\Models\Pengguna;
use App\Models\Admin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // === REGISTER PENGGUNA (Mahasiswa/Staf) ===
    public function register(Request $request)
    {
        // 1. Validasi Input
        $request->validate([
            'nim_nip' => 'required|unique:pengguna,nim_nip',
            'nama_lengkap' => 'required',
            'email' => 'required|email|unique:pengguna,email',
            'kata_sandi' => 'required|min:6',
            'unit_terkait' => 'required',
        ]);

        // 2. Simpan ke Database
        $pengguna = Pengguna::create([
            'nim_nip' => $request->nim_nip,
            'nama_lengkap' => $request->nama_lengkap,
            'email' => $request->email,
            'kata_sandi' => Hash::make($request->kata_sandi), // Password di-hash
            'unit_terkait' => $request->unit_terkait,
            'tanggal' => now(),
        ]);

        // 3. Buat Token (Agar langsung login)
        $token = $pengguna->createToken('auth_token')->plainTextToken;

        // 4. Kirim Respon ke React
        return response()->json([
            'message' => 'Registrasi berhasil',
            'role' => 'pengguna',
            'data' => $pengguna,
            'token' => $token
        ], 201);
    }

    // === LOGIN (Bisa untuk Pengguna atau Admin) ===
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'kata_sandi' => 'required',
        ]);

        // Cek 1: Apakah dia Admin?
        $admin = Admin::where('email_admin', $request->email)->first();
        if ($admin && Hash::check($request->kata_sandi, $admin->kata_sandi)) {
            $token = $admin->createToken('admin_token')->plainTextToken;
            return response()->json([
                'message' => 'Login berhasil sebagai Admin',
                'role' => 'admin',
                'token' => $token,
                'user' => $admin
            ]);
        }

        // Cek 2: Apakah dia Pengguna Biasa?
        $pengguna = Pengguna::where('email', $request->email)->first();
        if ($pengguna && Hash::check($request->kata_sandi, $pengguna->kata_sandi)) {
            $token = $pengguna->createToken('user_token')->plainTextToken;
            return response()->json([
                'message' => 'Login berhasil',
                'role' => 'pengguna',
                'token' => $token,
                'user' => $pengguna
            ]);
        }

        // Jika gagal keduanya
        return response()->json(['message' => 'Email atau kata sandi salah'], 401);
    }

    // === LOGOUT ===
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logout berhasil']);
    }
}