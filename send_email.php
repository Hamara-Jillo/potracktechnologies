<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

header('Content-Type: application/json');

// --- SIMPLE ENV LOADER ---
function loadEnv($path) {
    if (!file_exists($path)) {
        throw new Exception(".env file missing");
    }
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($name, $value) = explode('=', $line, 2);
        // Clean values and set as environment variables
        putenv(trim($name) . "=" . trim($value));
    }
}

 // --- REUSABLE MAILER FACTORY ---
    function createMailer(): PHPMailer {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = getenv('SMTP_HOST');
        $mail->SMTPAuth   = true;
        $mail->Username   = getenv('SMTP_USER');
        $mail->Password   = getenv('SMTP_PASS');
        $mail->Port       = (int) getenv('SMTP_PORT');
        $mail->SMTPSecure = getenv('SMTP_SECURE') === 'ssl' 
                            ? PHPMailer::ENCRYPTION_SMTPS 
                            : PHPMailer::ENCRYPTION_STARTTLS;

        $mail->isHTML(true);
        $mail->CharSet = 'UTF-8';
        return $mail;
    }


try {
    loadEnv(__DIR__ . '/.env');

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method');
    }

    $name    = trim($_POST['name'] ?? '');
    $email   = trim($_POST['email'] ?? '');
    $phone   = trim($_POST['phone'] ?? '');
    $service = trim($_POST['service'] ?? '');
    $message = trim($_POST['message'] ?? '');

    if (!$name || !$email || !$phone || !$service) {
        throw new Exception('Missing required fields');
    }


    /* -----------------------------------------------------
       1. NOTIFY COMPANY (Admin Email)
     ----------------------------------------------------- */
    $mailAdmin = createMailer();
    $mailAdmin->setFrom(getenv('SMTP_USER'), 'Potrack Website');
    $mailAdmin->addAddress('info@potracktechnologies.com');
    // Note: Removed the second gmail address to avoid duplicate notifications
    
    $mailAdmin->Subject = 'New Quote Request From: ' . $name;
    $mailAdmin->Body = 
                "<html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>
                    <div style='background: #0b4a7d; color: white; padding: 20px; text-align: center;'>
                        <h2>New Inquiry - Potrack Web Terminal</h2>
                    </div>
                    <div style='padding: 20px; border: 1px solid #eee;'>
                        <p><strong>Customer Name:</strong> $name</p>
                        <p><strong>Customer Email:</strong> $email</p>
                        <p><strong>Phone:</strong> $phone</p>
                        <p><strong>Service Requested:</strong> $service</p>
                        <hr style='border: 0; border-top: 1px solid #eee;'>
                        <p><strong>Message:</strong><br>$message</p>
                    </div>
                    <p style='font-size: 11px; color: #888;'>Sent via webmaster@potracktechnologies.com</p>
                </body>
                </html>";
    $mailAdmin->send();

    /* -----------------------------------------------------
       2. AUTO-REPLY TO CUSTOMER
    ----------------------------------------------------- */
    $mailCustomer = createMailer();
    $mailCustomer->setFrom(getenv('SMTP_USER'), 'Potrack Technologies');
    $mailCustomer->addAddress($email, $name); // ONLY the customer here

    $mailCustomer->Subject = 'We Received Your Request';
    $mailCustomer->Body = "
        <html>
        <body style='font-family:Arial;color:#333'>
            <p>Dear {$name},</p>

            <p>
                Thank you for contacting <strong>Potrack Technologies Ltd</strong>.
            </p>

            <p>
                We have received your request for <strong>{$service}</strong>.
                Our team will get back to you shortly.
            </p>

            <p>
                <strong>Contact:</strong><br>
                📞 +254 725 415 885<br>
                📧 info@potracktechnologies.com
            </p>

            <p>
                Kind regards,<br>
                <strong>Potrack Technologies Ltd</strong>
            </p>
        </body>
        </html>
    ";
    
    $mailCustomer->send();

    echo json_encode(['status' => 'success', 'message' => 'Emails sent successfully']);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}