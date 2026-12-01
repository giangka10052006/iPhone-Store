<?php

// 1. Thông tin kết nối database
$host = "localhost";
$dbname = "iphone_store";
$username = "root";
$password = "";

// 2. Thực hiện kết nối
try {

    $conn = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password
    );

    // 3. Thiết lập chế độ báo lỗi
    $conn->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

    // 4. Thiết lập kiểu dữ liệu trả về
    $conn->setAttribute(
        PDO::ATTR_DEFAULT_FETCH_MODE,
        PDO::FETCH_ASSOC
    );

} catch (PDOException $e) {

    die("Lỗi kết nối database: " . $e->getMessage());

}
