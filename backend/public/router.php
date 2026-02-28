<?php
// +----------------------------------------------------------------------
// | ThinkPHP 内置 Web Server 路由文件
// +----------------------------------------------------------------------

if (is_file($_SERVER["DOCUMENT_ROOT"] . $_SERVER["SCRIPT_NAME"])) {
    return false;
}
else {
    $_SERVER["SCRIPT_FILENAME"] = $_SERVER["DOCUMENT_ROOT"] . '/index.php';
    require $_SERVER["DOCUMENT_ROOT"] . '/index.php';
}