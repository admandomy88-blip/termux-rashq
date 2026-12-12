<?php
function e(?string $v): string { return htmlspecialchars($v ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function redirect(string $path): never { header('Location: ' . $path); exit; }
function csrf_token(): string { if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32)); return $_SESSION['csrf']; }
function verify_csrf(): void { if ($_SERVER['REQUEST_METHOD']==='POST' && !hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf'] ?? '')) { http_response_code(419); exit('انتهت صلاحية الطلب. حدّث الصفحة وحاول مجددًا.'); } }
function current_user(PDO $pdo): ?array { if (empty($_SESSION['user_id'])) return null; $s=$pdo->prepare('SELECT id,name,email,role,status,balance FROM users WHERE id=?'); $s->execute([$_SESSION['user_id']]); $u=$s->fetch(); return $u ?: null; }
function require_login(PDO $pdo): array { $u=current_user($pdo); if(!$u) redirect('index.php?page=login'); if($u['status']!=='active') { session_destroy(); exit('الحساب موقوف. تواصل مع الإدارة.'); } return $u; }
function require_role(array $u, array $roles): void { if(!in_array($u['role'],$roles,true)) { http_response_code(403); exit('غير مصرح لك بالوصول.'); } }
function can(PDO $pdo, array $u, string $permission): bool { if($u['role']==='admin') return true; if($u['role']!=='moderator') return false; $s=$pdo->prepare('SELECT 1 FROM moderator_permissions WHERE user_id=? AND permission_key=?'); $s->execute([$u['id'],$permission]); return (bool)$s->fetchColumn(); }
function require_permission(PDO $pdo,array $u,string $permission): void { if(!can($pdo,$u,$permission)){http_response_code(403);exit('لا تملك صلاحية تنفيذ هذا الإجراء.');} }
function audit(PDO $pdo, ?int $actor, string $action, string $details=''): void { $s=$pdo->prepare('INSERT INTO audit_logs(actor_id,action,details,ip_address) VALUES(?,?,?,?)'); $s->execute([$actor,$action,$details,$_SERVER['REMOTE_ADDR']??'']); }
function money($n): string { return number_format((float)$n,2).' ج.م'; }
function flash(string $msg, string $type='ok'): void { $_SESSION['flash']=['msg'=>$msg,'type'=>$type]; }

function setting(PDO $pdo, string $key, string $default=''): string {
    try { $s=$pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key=?'); $s->execute([$key]); $v=$s->fetchColumn(); return $v===false?$default:(string)$v; }
    catch (Throwable $e) { return $default; }
}
function csrf_field(): string { return '<input type="hidden" name="csrf" value="'.e(csrf_token()).'">'; }
