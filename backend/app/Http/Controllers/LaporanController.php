<?php



namespace App\Http\Controllers;



use App\Models\Laporan;

use Illuminate\Http\Request;

use Illuminate\Support\Facades\Storage;



class LaporanController extends Controller

{

    // === 1. LIHAT SEMUA LAPORAN (Pencarian & Filter) ===

    public function index(Request $request)

    {

        $query = Laporan::with('pengguna'); // Ambil data pelapor juga



        // Filter: Jenis (Kehilangan/Temuan)

        if ($request->has('jenis_laporan')) {

            $query->where('jenis_laporan', $request->jenis_laporan);

        }



        // Filter: Kategori

        if ($request->filled('kategori_barang')) { // "Filled" memastikan isinya TIDAK kosong

            $query->where('kategori_barang', $request->kategori_barang);

        }



        // Pencarian: Nama Barang atau Lokasi

        if ($request->has('keyword')) {

            $keyword = $request->keyword;

            $query->where(function ($q) use ($keyword) {

                $q->where('nama_barang', 'like', "%$keyword%")

                    ->orWhere('lokasi', 'like', "%$keyword%")

                    ->orWhere('deskripsi_publik', 'like', "%$keyword%");

            });

        }



        $laporan = $query->latest()->get();



        return response()->json([

            'message' => 'Daftar laporan berhasil diambil',

            'data' => $laporan

        ]);

    }



    // === 2. BUAT LAPORAN BARU ===

    public function store(Request $request)

    {

        $request->validate([

            'jenis_laporan' => 'required|in:Kehilangan,Temuan',

            'nama_barang' => 'required',

            'kategori_barang' => 'required',

            'lokasi' => 'required',

            'tanggal_laporan' => 'required|date',

            'foto_barang' => 'nullable|image|max:2048', // Max 2MB

        ]);



        // Upload Foto (Jika ada)

        $pathFoto = null;

        if ($request->hasFile('foto_barang')) {

            // Simpan di folder: storage/app/public/laporan_images

            $pathFoto = $request->file('foto_barang')->store('laporan_images', 'public');

        }



        $laporan = Laporan::create([

            'id_pengguna' => $request->user()->id_pengguna, // Otomatis dari token login

            'jenis_laporan' => $request->jenis_laporan,

            'nama_barang' => $request->nama_barang,

            'deskripsi_publik' => $request->deskripsi_publik,

            'deskripsi_privat' => $request->deskripsi_privat, // Hanya untuk admin/verifikasi

            'kategori_barang' => $request->kategori_barang,

            'lokasi' => $request->lokasi,

            'tanggal_laporan' => $request->tanggal_laporan,

            'foto_barang' => $pathFoto,

            'status_laporan' => 'Open',

        ]);



        return response()->json([

            'message' => 'Laporan berhasil dibuat',

            'data' => $laporan

        ], 201);

    }



    // === 3. DETAIL LAPORAN ===

    public function show($id)

    {

        $laporan = Laporan::with('pengguna')->find($id);



        if (!$laporan) {

            return response()->json(['message' => 'Laporan tidak ditemukan'], 404);

        }



        return response()->json(['data' => $laporan]);

    }



    // === 4. SMART MATCHING (Mencari Kecocokan) ===

    // Algoritma: Cari barang 'lawan jenis' dengan kategori SAMA dan nama MIRIP

    public function getMatches($id)

    {

        $laporanSaya = Laporan::find($id);

       

        if (!$laporanSaya) return response()->json(['message' => 'Not found'], 404);



        // Tentukan lawan jenis (Hilang vs Temuan)

        $targetJenis = ($laporanSaya->jenis_laporan == 'Kehilangan') ? 'Temuan' : 'Kehilangan';



        $matches = Laporan::where('jenis_laporan', $targetJenis)

            ->where('kategori_barang', $laporanSaya->kategori_barang) // Kategori harus sama

            ->where('status_laporan', 'Open') // Hanya yang belum diklaim

            ->where('nama_barang', 'like', '%' . $laporanSaya->nama_barang . '%') // Nama mirip

            ->get();



        return response()->json([

            'message' => 'Kecocokan ditemukan',

            'source' => $laporanSaya,

            'matches' => $matches

        ]);

    }

}