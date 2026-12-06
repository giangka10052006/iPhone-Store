
<?php
// =====================================================
// API BẬT / TẮT KHUYẾN MÃI - ADMIN
// =====================================================

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../../../config/database.php";

// 1. Kiểm tra quyền admin
if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["user_role"]) ||
    $_SESSION["user_role"] !== "admin"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "Bạn không có quyền thực hiện chức năng này."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 2. Chỉ chấp nhận POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Phương thức không được hỗ trợ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// 3. Lấy dữ liệu
$data = json_decode(file_get_contents("php://input"), true);

$id = filter_var(
    $data["id"] ?? null,
    FILTER_VALIDATE_INT
);

$trangThai = $data["trang_thai"] ?? null;

// 4. Kiểm tra dữ liệu
if (
    !$id ||
    !in_array($trangThai, [0, 1, "0", "1"], true)
) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Thông tin yêu cầu không hợp lệ."
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$trangThai = (int)$trangThai;

// 5. Cập nhật trạng thái
try {
    $sql = "
        UPDATE ma_giam_gia
        SET trang_thai = :trang_thai
        WHERE id = :id
    ";

    $stmt = $conn->prepare($sql);

    $stmt->execute([
        ":trang_thai" => $trangThai,
        ":id" => $id
    ]);

    if ($stmt->rowCount() === 0) {
        // Kiểm tra bản ghi có tồn tại hay không
        $check = $conn->prepare("
            SELECT id
            FROM ma_giam_gia
            WHERE id = ?
        ");

        $check->execute([$id]);

        if (!$check->fetch()) {
            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "Không tìm thấy khuyến mãi."
            ], JSON_UNESCAPED_UNICODE);

            exit;
        }
    }

    echo json_encode([
        "success" => true,
        "message" => $trangThai === 1
            ? "Đã kích hoạt khuyến mãi."
            : "Đã tạm dừng khuyến mãi.",
        "trang_thai" => $trangThai
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Không thể thay đổi trạng thái khuyến mãi."
    ], JSON_UNESCAPED_UNICODE);
}
