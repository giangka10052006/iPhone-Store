
<?php
// =====================================================
// VNPAY RETURN - IHUB
// Nhận kết quả khi khách hàng quay lại website
// =====================================================

require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../config/vnpay.php";

// =====================================================
// 1. HÀM CHUYỂN HƯỚNG
// =====================================================

function chuyenHuongKetQua($orderId, $status)
{
    $url = "/iPhone-Store/frontend/pages/don-hang-thanh-cong.html";

    $url .= "?order_id=" . urlencode((string) $orderId);
    $url .= "&payment_status=" . urlencode($status);

    header("Location: " . $url);
    exit;
}

// =====================================================
// 2. LẤY DỮ LIỆU VNPAY
// =====================================================

$inputData = [];

foreach ($_GET as $key => $value) {
    if (strpos($key, "vnp_") === 0) {
        $inputData[$key] = $value;
    }
}

$orderId = $inputData["vnp_TxnRef"] ?? "";

if (
    $orderId === "" ||
    !ctype_digit((string) $orderId) ||
    empty($inputData["vnp_SecureHash"])
) {
    chuyenHuongKetQua("", "invalid");
}

// =====================================================
// 3. KIỂM TRA CHỮ KÝ
// =====================================================

$secureHash = $inputData["vnp_SecureHash"];

unset($inputData["vnp_SecureHash"]);
unset($inputData["vnp_SecureHashType"]);

ksort($inputData);

$hashData = "";

foreach ($inputData as $key => $value) {
    if ($hashData !== "") {
        $hashData .= "&";
    }

    $hashData .= urlencode($key) . "=" . urlencode($value);
}

$checkSum = hash_hmac(
    "sha512",
    $hashData,
    VNPAY_HASH_SECRET
);

if (!hash_equals($checkSum, $secureHash)) {
    chuyenHuongKetQua($orderId, "invalid");
}

// =====================================================
// 4. KIỂM TRA ĐƠN HÀNG VÀ SỐ TIỀN
// =====================================================

try {

    $stmt = $conn->prepare("
        SELECT
            ma_don_hang,
            thanh_tien,
            phuong_thuc_thanh_toan,
            trang_thai_thanh_toan
        FROM don_hang
        WHERE ma_don_hang = :ma_don_hang
        LIMIT 1
    ");

    $stmt->execute([
        ":ma_don_hang" => $orderId
    ]);

    $order = $stmt->fetch();

    if (!$order || $order["phuong_thuc_thanh_toan"] !== "vnpay") {
        chuyenHuongKetQua($orderId, "invalid");
    }

    $vnpAmount = (int) ($inputData["vnp_Amount"] ?? 0);

    $orderAmount = (int) round(
        (float) $order["thanh_tien"] * 100
    );

    if ($vnpAmount !== $orderAmount) {
        chuyenHuongKetQua($orderId, "invalid");
    }

    // =================================================
    // 5. XÁC ĐỊNH TRẠNG THÁI HIỂN THỊ
    // =================================================

    if ($order["trang_thai_thanh_toan"] === "da_thanh_toan") {

        chuyenHuongKetQua($orderId, "success");

    }

    $responseCode = $inputData["vnp_ResponseCode"] ?? "";
    $transactionStatus = $inputData["vnp_TransactionStatus"] ?? "";

    if (
        $responseCode === "00" &&
        $transactionStatus === "00"
    ) {
        // VNPay báo thành công nhưng IPN chưa cập nhật database.
        // Không tự đánh dấu đơn hàng đã thanh toán.
        chuyenHuongKetQua($orderId, "pending");
    }

    chuyenHuongKetQua($orderId, "failed");

} catch (PDOException $e) {

    error_log("VNPay Return Error: " . $e->getMessage());

    chuyenHuongKetQua($orderId, "pending");
}
