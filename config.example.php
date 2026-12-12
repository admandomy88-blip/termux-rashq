<?php
return [
    'app_name' => 'TERMUX RASHQ ULTRA',
    'base_url' => 'http://localhost/termux_rashq_ultra/public',
    'timezone' => 'Africa/Cairo',
    'debug' => false,
    'db' => [
        'host' => '127.0.0.1', 'name' => 'termux_rashq',
        'user' => 'root', 'pass' => '', 'charset' => 'utf8mb4'
    ],
    // ضع بيانات بوابة الدفع الرسمية في متغيرات البيئة بعد تفعيل حساب التاجر.
    'payments' => [
        'paymob' => ['enabled' => false, 'api_key' => getenv('PAYMOB_API_KEY') ?: '', 'integration_id' => getenv('PAYMOB_INTEGRATION_ID') ?: ''],
        'fawry'  => ['enabled' => false, 'merchant_code' => getenv('FAWRY_MERCHANT_CODE') ?: '', 'security_key' => getenv('FAWRY_SECURITY_KEY') ?: ''],
    ],
];
