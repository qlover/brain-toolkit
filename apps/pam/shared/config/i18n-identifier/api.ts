/**
 * @description 服务器错误
 * @localZh 服务器错误
 * @localEn Server error
 */
export const API_SERVER_ERROR = 'api:server__error';

/**
 * @description 用户未找到
 * @localZh 用户未找到
 * @localEn User not found
 */
export const API_USER_NOT_FOUND = 'api:user__not_found';

/**
 * @description 用户未验证
 * @localZh 用户未验证
 * @localEn User not verified
 */
export const API_USER_NOT_VERIFIED = 'api:user__not_verfified';

/**
 * @description 用户已存在
 * @localZh 用户已存在
 * @localEn User already exists
 */
export const API_USER_ALREADY_EXISTS = 'api:user__already_exists';

/**
 * @description 响应不正确
 * @localZh 响应不正确
 * @localEn Response not correct
 */
export const API_RESPONSE_NOT_OK = 'api:RESPONSE_NOT_OK';

/**
 * @description 未授权（旧码，新分支不再抛出）
 * @localZh 未授权
 * @localEn Not authorized
 */
export const API_NOT_AUTHORIZED = 'api:not_authorized';

/**
 * @description 当前没有登录会话
 * @localZh 请先登录
 * @localEn Please sign in
 */
export const API_LOGIN_REQUIRED = 'api:login_required';

/**
 * @description CLI Bearer 缺失、为空或已失效
 * @localZh CLI 登录已失效，请重新执行 pamenv login
 * @localEn CLI session is invalid. Run pamenv login again
 */
export const API_CLI_TOKEN_INVALID = 'api:cli_token_invalid';

/**
 * @description 已登录但没有该操作的权限
 * @localZh 没有该操作的权限
 * @localEn You do not have permission for this action
 */
export const API_PERMISSION_DENIED = 'api:permission_denied';

/**
 * @description 不能 fork 自己的项目
 * @localZh 不能 fork 自己的项目
 * @localEn You cannot fork your own project
 */
export const API_PAM_FORK_OWN_PROJECT = 'api:pam_fork_own_project';

/**
 * @description 只能 fork 公开项目
 * @localZh 只能 fork 公开项目
 * @localEn Only public projects can be forked
 */
export const API_PAM_FORK_NOT_PUBLIC = 'api:pam_fork_not_public';

/**
 * @description 仓库已绑定到其他项目
 * @localZh 该仓库已绑定到其他项目
 * @localEn This repository is already bound to another project
 */
export const API_PAM_CI_REPO_BOUND = 'api:pam_ci_repo_bound';

/**
 * @description 不支持的 CI 平台
 * @localZh 不支持的 CI 平台
 * @localEn Unsupported CI provider
 */
export const API_PAM_CI_PROVIDER_UNSUPPORTED =
  'api:pam_ci_provider_unsupported';

/**
 * @description CI / OIDC 令牌无效、过期或与绑定不一致
 * @localZh CI 令牌无效或已过期
 * @localEn CI token is invalid or expired
 */
export const API_PAM_CI_TOKEN_INVALID = 'api:pam_ci_token_invalid';

/**
 * @description OIDC 换票请求没有 idToken
 * @localZh 缺少 CI 令牌
 * @localEn CI token is required
 */
export const API_PAM_CI_TOKEN_REQUIRED = 'api:pam_ci_token_required';

/**
 * @description 令牌里读不出仓库
 * @localZh 令牌中没有仓库信息
 * @localEn CI token does not contain a repository
 */
export const API_PAM_CI_TOKEN_RESOURCE_MISSING =
  'api:pam_ci_token_resource_missing';

/**
 * @description 令牌中的仓库与绑定不一致
 * @localZh 令牌中的仓库与绑定不一致
 * @localEn CI token repository does not match the binding
 */
export const API_PAM_CI_REPO_MISMATCH = 'api:pam_ci_repo_mismatch';

/**
 * @description 仓库尚未绑定 CI
 * @localZh 该仓库尚未绑定 CI
 * @localEn This repository is not bound to CI
 */
export const API_PAM_CI_BINDING_NOT_FOUND = 'api:pam_ci_binding_not_found';

/**
 * @description CI 用户记录不存在
 * @localZh CI 用户不存在，请重新绑定
 * @localEn CI user is missing. Bind CI again
 */
export const API_PAM_CI_USER_MISSING = 'api:pam_ci_user_missing';

/**
 * @description 创建 CI 账号失败
 * @localZh CI 用户创建失败，请稍后重试
 * @localEn Failed to create the CI user. Try again later
 */
export const API_PAM_CI_USER_CREATE_FAILED = 'api:pam_ci_user_create_failed';

/**
 * @description 项目存在但没有归属团队
 * @localZh 项目尚未归属团队
 * @localEn This project is not assigned to a team
 */
export const API_PAM_PROJECT_TEAM_MISSING = 'api:pam_project_team_missing';

/**
 * @description 团队不存在
 * @localZh 团队未找到
 * @localEn Team not found
 */
export const API_PAM_TEAM_NOT_FOUND = 'api:pam_team_not_found';

/**
 * @description 个人团队不允许该成员或解散操作
 * @localZh 个人团队不能进行此操作
 * @localEn Personal teams cannot do this
 */
export const API_PAM_TEAM_PERSONAL_LOCKED = 'api:pam_team_personal_locked';

/**
 * @description 只有团队所有者可以解散团队或挂上项目
 * @localZh 只有团队所有者可以执行此操作
 * @localEn Only the team owner can do this
 */
export const API_PAM_TEAM_OWNER_ONLY = 'api:pam_team_owner_only';

/**
 * @description 不能通过成员接口变更团队所有者
 * @localZh 不能变更团队所有者
 * @localEn The team owner cannot be changed this way
 */
export const API_PAM_TEAM_OWNER_LOCKED = 'api:pam_team_owner_locked';

/**
 * @description 成员写入后列表里读不到
 * @localZh 成员保存后未能读回，请重试
 * @localEn Team member was not saved. Try again
 */
export const API_PAM_TEAM_MEMBER_PERSIST_FAILED =
  'api:pam_team_member_persist_failed';

/**
 * @description 设备码无效或已过期
 * @localZh 设备码无效或已过期
 * @localEn Device code is invalid or expired
 */
export const API_PAM_DEVICE_CODE_INVALID = 'api:pam_device_code_invalid';

/**
 * @description 手机号格式不正确
 * @localZh 手机号格式不正确
 * @localEn Invalid phone number
 */
export const API_OTP_PHONE_INVALID = 'api:otp_phone_invalid';

/**
 * @description Webhook 签名校验失败
 * @localZh Webhook 签名无效
 * @localEn Invalid webhook signature
 */
export const API_WEBHOOK_SIGNATURE_INVALID = 'api:webhook_signature_invalid';

/**
 * @description 页码不正确
 * @localZh 页码不正确
 * @localEn Page number is incorrect
 */
export const API_PAGE_INVALID = 'api:page__invalid';

/**
 * @description 刷新用户信息失败
 * @localZh 刷新用户信息失败
 * @localEn Refresh user information failed
 */
export const API_REFRESH_USER_INFO_FAILED = 'api:refresh_user_info_failed';

// --- OAuth (RFC 6749 / OIDC) — use as App API `id` and map to RFC `error` on token/userinfo endpoints ---

/**
 * @description OAuth invalid request
 * @localZh 请求无效或参数不完整
 * @localEn Invalid OAuth request
 */
export const API_OAUTH_INVALID_REQUEST = 'api:oauth_invalid_request';

/**
 * @description 本站不提供注册，由上游账号服务处理
 * @localZh 当前不支持在此注册
 * @localEn Registration is not available here
 */
export const API_REGISTRATION_NOT_SUPPORTED = 'api:registration_not_supported';

/**
 * @description Brain OAuth 站点或客户端未配置
 * @localZh Brain 登录尚未配置
 * @localEn Brain sign-in is not configured
 */
export const API_BRAIN_OAUTH_NOT_CONFIGURED = 'api:brain_oauth_not_configured';

/**
 * @description 站点关闭了 Brain PKCE 登录
 * @localZh Brain 登录未开启
 * @localEn Brain sign-in is disabled
 */
export const API_BRAIN_OAUTH_DISABLED = 'api:brain_oauth_disabled';

/**
 * @description PKCE state 缺失或不匹配
 * @localZh 登录状态已失效，请重新发起登录
 * @localEn Sign-in state expired. Start Brain sign-in again
 */
export const API_BRAIN_OAUTH_STATE_INVALID = 'api:brain_oauth_state_invalid';

/**
 * @description Brain 授权端返回了错误
 * @localZh Brain 登录未完成，请重试
 * @localEn Brain sign-in did not finish. Try again
 */
export const API_BRAIN_OAUTH_PROVIDER_ERROR = 'api:brain_oauth_provider_error';

/**
 * @description 用授权码换访问令牌失败
 * @localZh 登录换票失败，请重试
 * @localEn Failed to exchange the Brain sign-in code. Try again
 */
export const API_BRAIN_OAUTH_TOKEN_FAILED = 'api:brain_oauth_token_failed';

/**
 * @description 读取 Brain 用户资料失败
 * @localZh 读取登录资料失败，请重试
 * @localEn Failed to read the Brain profile. Try again
 */
export const API_BRAIN_OAUTH_USERINFO_FAILED =
  'api:brain_oauth_userinfo_failed';

/**
 * @description OAuth invalid client credentials
 * @localZh 客户端认证失败
 * @localEn Invalid OAuth client
 */
export const API_OAUTH_INVALID_CLIENT = 'api:oauth_invalid_client';

/**
 * @description OAuth invalid or expired grant
 * @localZh 授权无效或已过期
 * @localEn Invalid OAuth grant
 */
export const API_OAUTH_INVALID_GRANT = 'api:oauth_invalid_grant';

/**
 * @description OAuth invalid or missing access token
 * @localZh 访问令牌无效
 * @localEn Invalid OAuth access token
 */
export const API_OAUTH_INVALID_TOKEN = 'api:oauth_invalid_token';

/**
 * @description OAuth client not authorized for this request
 * @localZh 客户端无权执行此操作
 * @localEn Unauthorized OAuth client
 */
export const API_OAUTH_UNAUTHORIZED_CLIENT = 'api:oauth_unauthorized_client';

/**
 * @description OAuth client not authorized for this request
 * @localZh 重定向错误
 * @localEn Redirect error
 */
export const API_REDIRECT_URL = 'api:redirect_url';

/**
 * @description OAuth scope not allowed
 * @localZh 请求的权限范围无效
 * @localEn Invalid OAuth scope
 */
export const API_OAUTH_INVALID_SCOPE = 'api:oauth_invalid_scope';

/**
 * @description OAuth resource owner denied consent
 * @localZh 用户拒绝授权
 * @localEn OAuth access denied
 */
export const API_OAUTH_ACCESS_DENIED = 'api:oauth_access_denied';

/**
 * @description OAuth unsupported response type
 * @localZh 不支持的 response_type
 * @localEn Unsupported OAuth response type
 */
export const API_OAUTH_UNSUPPORTED_RESPONSE_TYPE =
  'api:oauth_unsupported_response_type';

/**
 * @description OAuth unsupported grant type
 * @localZh 不支持的 grant_type
 * @localEn Unsupported OAuth grant type
 */
export const API_OAUTH_UNSUPPORTED_GRANT_TYPE =
  'api:oauth_unsupported_grant_type';

/**
 * @description OAuth authorization server error
 * @localZh 授权服务暂时不可用
 * @localEn OAuth server error
 */
export const API_OAUTH_SERVER_ERROR = 'api:oauth_server_error';

/**
 * @description OAuth wrapper upstream login failed during middleware sign-in
 * @localZh 登录失败，请检查账号或密码
 * @localEn OAuth wrapper sign-in failed
 */
export const API_OAUTH_WRAPPER_AUTH_FAILED = 'api:oauth_wrapper_auth_failed';

/**
 * @description 请求体为空
 * @localZh 请求参数为空
 * @localEn Request parameters are required
 */
export const API_REQUEST_BODY_EMPTY = 'api:request_body_empty';

/**
 * @description 请求体不是合法 JSON
 * @localZh 请求体无法解析
 * @localEn Request body could not be parsed
 */
export const API_REQUEST_BODY_INVALID = 'api:request_body_invalid';

/**
 * @description 没有pam 项目
 * @localZh 项目未找到
 * @localEn Project Not Found
 */
export const API_PAM_PROJECT_NOT_FOUND = 'api:pam_project_not_found';

/**
 * @description Transfer target user was not found
 * @localZh 未找到目标用户，请确认邮箱或用户 ID
 * @localEn Transfer target user was not found
 */
export const API_PAM_TRANSFER_USER_NOT_FOUND =
  'api:pam_transfer_user_not_found';

/**
 * @description Cannot transfer a project to yourself
 * @localZh 不能将项目转让给自己
 * @localEn Cannot transfer a project to yourself
 */
export const API_PAM_TRANSFER_TO_SELF = 'api:pam_transfer_to_self';

/**
 * @description Only the project owner can transfer ownership
 * @localZh 只有项目拥有者可以转让项目
 * @localEn Only the project owner can transfer this project
 */
export const API_PAM_TRANSFER_OWNER_ONLY = 'api:pam_transfer_owner_only';

/**
 * @description Only the project owner can delete the project
 * @localZh 只有项目拥有者可以删除项目
 * @localEn Only the project owner can delete this project
 */
export const API_PAM_DELETE_OWNER_ONLY = 'api:pam_delete_owner_only';

/**
 * @description Collaborator was not found on the project
 * @localZh 未找到该协作者
 * @localEn Collaborator not found on this project
 */
export const API_PAM_COLLABORATOR_NOT_FOUND = 'api:pam_collaborator_not_found';

/**
 * @description Collaborator already exists on the project
 * @localZh 该用户已是项目协作者
 * @localEn User is already a collaborator on this project
 */
export const API_PAM_COLLABORATOR_EXISTS = 'api:pam_collaborator_exists';

/**
 * @description Cannot add the project owner as a collaborator
 * @localZh 不能将项目所有者添加为协作者
 * @localEn Cannot add the project owner as a collaborator
 */
export const API_PAM_COLLABORATOR_IS_OWNER = 'api:pam_collaborator_is_owner';

/**
 * @description Project has no environment/repo URL to capture a cover from
 * @localZh 没有可用于截取封面的环境地址或仓库地址
 * @localEn No environment or repository URL available to capture a cover
 */
export const API_PAM_PREVIEW_URL_MISSING = 'api:pam_preview_url_missing';

/**
 * @description Failed to capture or store the project cover image
 * @localZh 封面截取或保存失败，请稍后重试
 * @localEn Failed to capture or store the cover image
 */
export const API_PAM_PREVIEW_CAPTURE_FAILED = 'api:pam_preview_capture_failed';

/**
 * @description Site logo proxy received an invalid or blocked URL
 * @localZh 站点 URL 无效
 * @localEn Invalid site URL
 */
export const API_PAM_SITE_URL_INVALID = 'api:pam_site_url_invalid';

/**
 * @description 没有pam 环境
 * @localZh 环境无效
 * @localEn PAM Environment Invalid
 */
export const API_PAM_ENV_NOT_FOUND = 'api:pam_env_not_found';

/**
 * @description 受保护环境只允许有导出权限的成员（管理员 / 所有者）使用
 * @localZh 该环境已设为受保护，只有项目管理员或所有者可以修改或使用
 * @localEn This environment is protected; only project admins or owners can change or use it
 */
export const API_PAM_ENV_PROTECTED = 'api:pam_env_protected';

/**
 * @description resolve 必须携带 seal 公钥，且算法受支持
 * @localZh 环境注入需要密封参数（seal），请升级 pamenv
 * @localEn Environment resolve requires a seal offer; upgrade pamenv
 */
export const API_PAM_ENV_RESOLVE_SEAL_REQUIRED =
  'api:pam_env_resolve_seal_required';

/**
 * @description resolve seal 算法不受支持或封包失败
 * @localZh 不支持的密封算法或密封失败
 * @localEn Unsupported resolve seal algorithm or seal failed
 */
export const API_PAM_ENV_RESOLVE_SEAL_FAILED =
  'api:pam_env_resolve_seal_failed';

/**
 * @description 部署快照 DEK 无效或无法包装/解包
 * @localZh 部署快照密钥无效
 * @localEn Deploy snapshot DEK is invalid
 */
export const API_PAM_DEPLOY_DEK_INVALID = 'api:pam_deploy_dek_invalid';

/**
 * @description 解开的部署密钥属于别的项目
 * @localZh 部署密钥不属于该项目
 * @localEn Deploy key does not belong to this project
 */
export const API_PAM_DEPLOY_DEK_PROJECT_MISMATCH =
  'api:pam_deploy_dek_project_mismatch';

/**
 * @description 项目 slug 不能重复
 * @localZh 项目 slug 已存在
 * @localEn PAM slug already exists
 */
export const API_PAM_SLUG_EXISTS = 'api:pam_slug_exists';

/**
 * @description 环境名不能重复
 * @localZh 环境名已存在
 * @localEn Env name already exists
 */
export const API_PAM_ENV_NAME_EXISTS = 'api:pam_env_name_exists';

/**
 * @description 环境id不存在
 * @localZh 环境id不存在
 * @localEn Env id not exists
 */
export const API_PAM_ENV_ID_NOT_EXISTS = 'api:pam_env_id_not_exists';

/**
 * @description 环境id不存在
 * @localZh 环境变量 key 重复
 * @localEn Env var key duplicate
 */
export const API_PAM_VARIABLE_KEY_DUPLICATE = 'api:pam_variable_key_duplicate';

/**
 * @description Sensitive variable value is required when creating or replacing
 * @localZh 敏感变量必须填写值
 * @localEn Sensitive variable value is required
 */
export const API_PAM_VARIABLE_VALUE_REQUIRED =
  'api:pam_variable_value_required';

/**
 * @description A value is a sensitive placeholder that does not belong to this environment
 * @localZh 变量值是敏感占位符，但不属于当前环境（可能从其它环境复制而来），请填写真实值
 * @localEn Value is a sensitive placeholder from another environment; enter the real value
 */
export const API_PAM_VARIABLE_PLACEHOLDER_INVALID =
  'api:pam_variable_placeholder_invalid';

/**
 * @description Password hashing / encrypt failed during register or reset
 * @localZh 密码加密失败
 * @localEn Failed to encrypt password
 */
export const API_ENCRYPT_PASSWORD_FAILED = 'api:encrypt_password_failed';

/**
 * @description OTP sign-in requires phone or email
 * @localZh OTP 登录需要有效的手机号或邮箱
 * @localEn OTP sign requires a valid phone or email
 */
export const API_OTP_SIGN_INVALID = 'api:otp_sign_invalid';

/**
 * @description OTP verify requires phone/email and token
 * @localZh OTP 校验需要手机号/邮箱以及验证码
 * @localEn OTP verification requires a valid phone/email and token
 */
export const API_OTP_VERIFY_INVALID = 'api:otp_verify_invalid';

/**
 * @description OTP / magic-link send rate limited (per IP cooldown)
 * @localZh 发送过于频繁，请稍后再试
 * @localEn Too many send attempts. Please try again later.
 */
export const API_OTP_SEND_RATE_LIMITED = 'api:otp_send_rate_limited';

/**
 * @description Phone OTP provider (e.g. aliyun) is not ready
 * @localZh 短信通道尚未配置完成
 * @localEn Phone OTP provider is not ready
 */
export const API_OTP_PROVIDER_NOT_READY = 'api:otp_provider_not_ready';

/**
 * @description Phone OTP SMS send failed (provider / upstream error)
 * @localZh 短信发送失败，请稍后重试
 * @localEn Failed to send SMS. Please try again later.
 */
export const API_OTP_SEND_FAILED = 'api:otp_send_failed';

/**
 * @description Phone OTP code is wrong or expired
 * @localZh 验证码错误或已过期
 * @localEn OTP code is invalid or expired
 */
export const API_OTP_CODE_INVALID = 'api:otp_code_invalid';

/**
 * @description 验证码不是 4 到 8 位数字
 * @localZh 验证码格式不正确
 * @localEn OTP code format is invalid
 */
export const API_OTP_CODE_FORMAT_INVALID = 'api:otp_code_format_invalid';

/**
 * @description 没有待校验的验证码
 * @localZh 请先获取验证码
 * @localEn Request an OTP code first
 */
export const API_OTP_CODE_NOT_FOUND = 'api:otp_code_not_found';

/**
 * @description 验证码已过期
 * @localZh 验证码已过期，请重新获取
 * @localEn OTP code has expired. Request a new one
 */
export const API_OTP_CODE_EXPIRED = 'api:otp_code_expired';

/**
 * @description 验证码数字不匹配
 * @localZh 验证码错误
 * @localEn OTP code is incorrect
 */
export const API_OTP_CODE_MISMATCH = 'api:otp_code_mismatch';

/**
 * @description Current account already has a different verified email
 * @localZh 当前账号已绑定其他邮箱
 * @localEn This account already has a different email bound
 */
export const API_BIND_EMAIL_ALREADY_BOUND = 'api:bind_email_already_bound';

/**
 * @description Target email account already has a different phone
 * @localZh 目标邮箱账号已绑定其他手机号，请先解绑后再合并
 * @localEn Target email account already has a different phone; unbind it first
 */
export const API_BIND_EMAIL_PHONE_CONFLICT = 'api:bind_email_phone_conflict';

/**
 * @description 邮箱验证到的账号不是要合并的那个用户
 * @localZh 验证到的账号与该邮箱不一致
 * @localEn Verified account does not match this email
 */
export const API_BIND_EMAIL_IDENTITY_MISMATCH =
  'api:bind_email_identity_mismatch';

/**
 * @description Brain login email matches an existing PAM account but Brain did not verify it
 * @localZh 该邮箱已注册 PAM 账号，请先用原方式登录
 * @localEn This email already has a PAM account; sign in with your original method first
 */
export const API_BRAIN_EMAIL_CONFLICT = 'api:brain_email_conflict';

/**
 * @description Bind-email target is the same as the current user (noop conflict)
 * @localZh 不能绑定到当前账号自身
 * @localEn Cannot bind email to the same account
 */
export const API_BIND_EMAIL_SAME_USER = 'api:bind_email_same_user';

/**
 * @description Change password requires a bound email (password login is email based)
 * @localZh 请先绑定邮箱后再修改密码
 * @localEn Bind an email before changing your password
 */
export const API_CHANGE_PASSWORD_EMAIL_REQUIRED =
  'api:change_password_email_required';

/**
 * @description Current password is wrong (or the account never set a password)
 * @localZh 当前密码不正确
 * @localEn Current password is incorrect
 */
export const API_CHANGE_PASSWORD_CURRENT_INCORRECT =
  'api:change_password_current_incorrect';

/**
 * @description New password does not meet the rules
 * @localZh 新密码需为 6–50 位且不能包含空格
 * @localEn New password must be 6–50 characters with no spaces
 */
export const API_CHANGE_PASSWORD_INVALID = 'api:change_password_invalid';

/**
 * @description New password equals the current one
 * @localZh 新密码不能与当前密码相同
 * @localEn New password must differ from the current password
 */
export const API_CHANGE_PASSWORD_SAME = 'api:change_password_same';

/**
 * @description Admin cannot change their own system role
 * @localZh 不能修改自己的系统角色
 * @localEn You cannot change your own system role
 */
export const API_ADMIN_USERS_CANNOT_CHANGE_SELF =
  'api:admin_users_cannot_change_self';

/**
 * @description CI Runner 由 OIDC 绑定托管，不可手动加人/改角色/移除
 * @localZh CI 用户由 OIDC 绑定管理，不能手动添加、修改或移除
 * @localEn CI users are managed by OIDC bindings and cannot be added, updated, or removed manually
 */
export const API_PAM_CI_USER_MANAGED = 'api:pam_ci_user_managed';

/**
 * @description Mail provider is disabled or missing required settings
 * @localZh 邮件通道未启用或配置不完整
 * @localEn Mail provider is disabled or not fully configured
 */
export const API_MAIL_PROVIDER_NOT_READY = 'api:mail_provider_not_ready';

/**
 * @description Mail provider rejected or failed to send the message
 * @localZh 邮件发送失败，请稍后重试
 * @localEn Failed to send email. Please try again later
 */
export const API_MAIL_SEND_FAILED = 'api:mail_send_failed';

/**
 * @description Recipient email is invalid
 * @localZh 收件邮箱格式不正确
 * @localEn Recipient email is invalid
 */
export const API_MAIL_RECIPIENT_INVALID = 'api:mail_recipient_invalid';

/**
 * @description Forgot password by email is turned off in site settings
 * @localZh 找回密码功能暂未开启
 * @localEn Password reset is not available
 */
export const API_PASSWORD_RESET_DISABLED = 'api:password_reset_disabled';

/**
 * @description Reset link is invalid, expired or already used
 * @localZh 重置链接无效或已过期，请重新申请
 * @localEn The reset link is invalid or has expired. Please request a new one
 */
export const API_PASSWORD_RESET_TOKEN_INVALID =
  'api:password_reset_token_invalid';

/**
 * @description Too many reset requests
 * @localZh 请求过于频繁，请稍后再试
 * @localEn Too many requests. Please try again later
 */
export const API_PASSWORD_RESET_RATE_LIMITED =
  'api:password_reset_rate_limited';

/**
 * @description Feedback record not found
 * @localZh 反馈不存在或无权访问
 * @localEn Feedback not found or access denied
 */
export const API_FEEDBACK_NOT_FOUND = 'api:feedback_not_found';

/**
 * @description Feedback screenshots are required
 * @localZh 请至少上传一张截图
 * @localEn Please upload at least one screenshot
 */
export const API_FEEDBACK_SCREENSHOTS_REQUIRED =
  'api:feedback_screenshots_required';

/**
 * @description Too many feedback screenshots
 * @localZh 截图数量超出限制
 * @localEn Too many screenshots
 */
export const API_FEEDBACK_SCREENSHOTS_TOO_MANY =
  'api:feedback_screenshots_too_many';

/**
 * @description Feedback screenshot file is empty
 * @localZh 截图文件为空
 * @localEn Screenshot file is empty
 */
export const API_FEEDBACK_SCREENSHOT_EMPTY = 'api:feedback_screenshot_empty';

/**
 * @description Feedback screenshot exceeds size limit
 * @localZh 截图文件过大
 * @localEn Screenshot file is too large
 */
export const API_FEEDBACK_SCREENSHOT_TOO_LARGE =
  'api:feedback_screenshot_too_large';

/**
 * @description Feedback screenshot content type is not allowed
 * @localZh 不支持的截图格式
 * @localEn Unsupported screenshot type
 */
export const API_FEEDBACK_SCREENSHOT_TYPE_UNSUPPORTED =
  'api:feedback_screenshot_type_unsupported';

/**
 * @description Feedback screenshot sync to GitHub Issue failed
 * @localZh 截图未能挂到 GitHub Issue，请重试
 * @localEn Failed to attach screenshots to the GitHub Issue; please retry
 */
export const API_FEEDBACK_SCREENSHOT_SYNC_FAILED =
  'api:feedback_screenshot_sync_failed';
