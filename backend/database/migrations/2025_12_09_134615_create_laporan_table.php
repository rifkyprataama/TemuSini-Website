<?php



use Illuminate\Database\Migrations\Migration;

use Illuminate\Database\Schema\Blueprint;

use Illuminate\Support\Facades\Schema;



return new class extends Migration

{

    /**

     * Run the migrations.

     */

    public function up(): void

    {

        Schema::create('laporan', function (Blueprint $table) {

            $table->id('id_laporan'); // Primary Key

           

            // Foreign Key ke tabel pengguna

            // constrained('nama_tabel_rujukan', 'nama_kolom_pk_rujukan')

            $table->foreignId('id_pengguna')->constrained('pengguna', 'id_pengguna')->onDelete('cascade');

           

            $table->string('jenis_laporan'); // 'Kehilangan' atau 'Temuan'

            $table->string('nama_barang');

            $table->text('deskripsi_publik');

            $table->text('deskripsi_privat')->nullable();

            $table->string('kategori_barang');

            $table->string('lokasi');

            $table->date('tanggal_laporan');

            $table->string('foto_barang')->nullable();

            $table->string('status_laporan'); // 'Open', 'Claimed', 'Closed'

            $table->date('tanggal_kedaluwarsa')->nullable();

            $table->timestamps();

        });

    }



    /**

     * Reverse the migrations.

     */

    public function down(): void

    {

        Schema::dropIfExists('laporan');

    }

};