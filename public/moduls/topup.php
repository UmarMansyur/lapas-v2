<?php
header("Access-Control-Allow-Origin: *"); // atau sesuaikan dengan asal frontend
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Autoload Composer
require __DIR__ . '/vendor/autoload.php';

use Mike42\Escpos\PrintConnectors\WindowsPrintConnector;
use Mike42\Escpos\Printer;

// Ambil input JSON dari body
$input = json_decode(file_get_contents("php://input"), true);

// Validasi input
if (!isset($input['registration_number'], $input['name'], $input['nominal'], $input['cashier'])) {
    http_response_code(400);
    echo json_encode(['message' => 'Data tidak lengkap']);
    exit;
}

try {
    $connector = new WindowsPrintConnector("POS-58");
    $printer = new Printer($connector);

    $printer->setJustification(Printer::JUSTIFY_CENTER);
    $printer->setEmphasis(true);
    $printer->text("PRIMKOPOS\n");
    $printer->setEmphasis(false);
    $printer->text("LAPAS II A PAMEKASAN\n");
    $printer->text("\n===============================\n");
    $printer->text("\nTanggal: " . date('Y-m-d H:i:s') . "\n");
    $printer->text("Kasir: " . $input['cashier'] . "\n");
    $printer->text("No. Registrasi: " . $input['registration_number'] . "\n");
    $printer->text("Nama: " . $input['name'] . "\n");
    $printer->text("Nominal: " . number_format($input['nominal'], 0, ',', '.') . "\n");
    $printer->text("Keterangan: Top Up Saldo\n");
    $printer->text("\n===============================\n");
    $printer->text("Terima Kasih\n");
    $printer->text("Atas Transaksi Anda\n");
    $printer->text("\n===============================\n");

    $printer->cut();
    $printer->close();

    echo json_encode(['message' => 'Struk berhasil dicetak.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['message' => 'Gagal mencetak struk', 'error' => $e->getMessage()]);
}
