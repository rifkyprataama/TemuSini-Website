<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Chatroom;
use App\Models\Pesan;
use App\Models\Pengguna;

class ChatController extends Controller
{
    // === 1. LIHAT DAFTAR OBROLAN (KOTAK MASUK) ===
    public function index(Request $request)
    {
        $userId = $request->user()->id_pengguna;

        // Ambil chatroom dimana user terlibat (sebagai penemu ATAU pengklaim)
        $chats = Chatroom::with(['klaim.laporan.pengguna', 'klaim.pengguna'])
            ->where('id_pengguna', $userId) // User sebagai Penemu (pemilik room)
            ->orWhereHas('klaim', function ($q) use ($userId) {
                $q->where('id_pengguna', $userId); // User sebagai Pengklaim
            })
            ->get()
            ->map(function ($chat) use ($userId) {
                // Ambil pesan terakhir
                $lastMessage = Pesan::where('id_chatroom', $chat->id_chatroom)
                    ->latest('stempel_waktu')
                    ->first();

                // Tentukan siapa lawan bicara
                // Penemu = Pemilik Laporan
                $penemu = $chat->klaim->laporan->pengguna;
                // Pengklaim = Orang yang ajukan klaim
                $pengklaim = $chat->klaim->pengguna;

                // Jika saya penemu, lawan saya pengklaim. Begitu sebaliknya.
                $lawan = ($userId == $penemu->id_pengguna) ? $pengklaim : $penemu;

                // Hitung pesan yang belum dibaca (dikirim orang lain)
                $unreadCount = Pesan::where('id_chatroom', $chat->id_chatroom)
                    ->where('id_pengguna', '!=', $userId)
                    ->where('dibaca', 0)
                    ->count();

                return [
                    'id_chatroom' => $chat->id_chatroom,
                    'status_chat' => $chat->status_chat ?? 'Active',
                    'barang' => $chat->klaim->laporan->nama_barang,
                    'foto' => $chat->klaim->laporan->foto_barang, // Pastikan path foto benar di frontend
                    'lawan_bicara' => $lawan->nama_lengkap ?? 'User', 
                    'last_message' => $lastMessage ? $lastMessage->isi_pesan : 'Obrolan dimulai',
                    'last_time' => $lastMessage ? $lastMessage->stempel_waktu : $chat->waktu_dibuat,
                    'unread_count' => $unreadCount
                ];
            })
            ->sortByDesc('last_time')
            ->values();

        return response()->json(['data' => $chats]);
    }

    // === 2. BUKA ROOM CHAT (DETAIL) ===
    public function show(Request $request, $id)
    {
        $userId = $request->user()->id_pengguna;

        // Validasi akses: Apakah user boleh lihat chat ini?
        $chat = Chatroom::with(['klaim.laporan.pengguna', 'klaim.pengguna'])->find($id);
        
        if (!$chat) {
            return response()->json(['message' => 'Chat tidak ditemukan'], 404);
        }

        // Tandai pesan dari lawan sebagai 'dibaca'
        Pesan::where('id_chatroom', $id)
            ->where('id_pengguna', '!=', $userId)
            ->update(['dibaca' => 1]);

        // Ambil semua pesan
        $pesan = Pesan::with('pengguna') // Load info pengirim (nama/foto)
            ->where('id_chatroom', $id)
            ->orderBy('stempel_waktu', 'asc')
            ->get();
        
        // Tentukan info header (Barang & Lawan Bicara)
        $penemu = $chat->klaim->laporan->pengguna;
        $pengklaim = $chat->klaim->pengguna;
        $lawan = ($userId == $penemu->id_pengguna) ? $pengklaim : $penemu;

        return response()->json([
            'room_info' => [
                'id_chatroom' => $chat->id_chatroom,
                'nama_barang' => $chat->klaim->laporan->nama_barang,
                'lawan_bicara' => $lawan->nama_lengkap,
                'status' => $chat->status_chat ?? 'Active'
            ],
            'data' => $pesan
        ]);
    }

    // === 3. KIRIM PESAN BARU ===
    public function store(Request $request, $id_chatroom)
    {
        $request->validate(['isi_pesan' => 'required|string|max:1000']);

        $chatroom = Chatroom::find($id_chatroom);
        
        // Cek status chat (jika sudah closed tidak bisa kirim)
        // Perhatikan: di migration kolomnya 'status_chat', pastikan konsisten
        if (!$chatroom) {
            return response()->json(['message' => 'Room tidak ditemukan'], 404);
        }

        $pesan = Pesan::create([
            'id_chatroom' => $id_chatroom,
            'id_pengguna' => $request->user()->id_pengguna,
            'isi_pesan' => $request->isi_pesan,
            'stempel_waktu' => now(),
            'status_moderasi' => 'aman',
            'dibaca' => 0 
        ]);
        
        // Load data pengguna untuk respon instan di frontend
        $pesan->load('pengguna');

        return response()->json(['message' => 'Pesan terkirim', 'data' => $pesan], 201);
    }

    // === 4. HITUNG UNREAD (NAVBAR) ===
    public function unreadCount(Request $request)
    {
        $userId = $request->user()->id_pengguna;

        // 1. Cari ID Chatroom dimana user terlibat
        $chatIds = Chatroom::where('id_pengguna', $userId) // User sbg Penemu
            ->orWhereHas('klaim', function ($q) use ($userId) {
                $q->where('id_pengguna', $userId); // User sbg Pengklaim
            })
            ->pluck('id_chatroom');

        // 2. Hitung pesan yang belum dibaca di room-room tersebut
        $count = Pesan::whereIn('id_chatroom', $chatIds)
            ->where('id_pengguna', '!=', $userId) // Pesan dari orang lain
            ->where('dibaca', 0)
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    // === 5. SELESAIKAN TRANSAKSI (TUTUP CHAT & LAPORAN) ===
    public function markAsDone(Request $request, $id)
    {
        // Cari room beserta relasi ke klaim & laporan
        $chatroom = Chatroom::with('klaim.laporan')->find($id);

        if (!$chatroom) {
            return response()->json(['message' => 'Chatroom tidak ditemukan'], 404);
        }

        // 1. Tutup Chatroom (Agar tidak bisa chat lagi)
        $chatroom->update(['status_chat' => 'Closed']);

        // 2. Update Status Laporan jadi 'Selesai'
        // Ini SANGAT PENTING agar di Dashboard Admin angka 'Barang Kembali' bertambah
        if ($chatroom->klaim && $chatroom->klaim->laporan) {
            $chatroom->klaim->laporan->update([
                'status_laporan' => 'Selesai',
                'updated_at' => now() // Catat waktu penyelesaian
            ]);
        }

        // (Opsional) Kirim pesan sistem otomatis sebagai penanda
        Pesan::create([
            'id_chatroom' => $id,
            'id_pengguna' => $request->user()->id_pengguna,
            'isi_pesan' => '✅ Transaksi telah diselesaikan. Barang sudah diterima.',
            'stempel_waktu' => now(),
            'status_moderasi' => 'system',
            'dibaca' => 1
        ]);

        return response()->json(['message' => 'Transaksi berhasil ditutup.']);
    }
}