<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . "/../../config/database.php";

try {
    $stmt = $conn->prepare("
        SELECT id, ho_ten, email, so_dien_thoai, dia_chi, vai_tro, ngay_tao
        FROM nguoi_dung
        WHERE vai_tro = 'customer'
        ORDER BY id DESC
    ");
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "items" => $rows
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Lỗi tải danh sách khách hàng!"
    ], JSON_UNESCAPED_UNICODE);
}