# apps/brain-oauth

## 3.2.0

### Minor Changes

#### 🐞 Bug Fixes

- **pamenv:** 插件失败句带上 pamenv 前缀 ([5a81519](https://github.com/qlover/brain-toolkit/commit/5a81519dc03c6d737b3017b44b169c606165b6ee)) ([#234](https://github.com/qlover/brain-toolkit/pull/234))

  Next 与 Vite 失败只打一行，并标明来自 pamenv。
  应用不再把 debug 写死为开启。

## 3.1.0

### Minor Changes

#### 🐞 Bug Fixes

- **brain-oauth:** 静默 pamenv 动态 cwd 的 Turbopack NFT 告警 ([8b51b24](https://github.com/qlover/brain-toolkit/commit/8b51b24383863d947ac53df2a34e2480ba9f9dbf)) ([#212](https://github.com/qlover/brain-toolkit/pull/212))

  pamenv-next 对 process.cwd 加 turbopackIgnore 并固定 .pam；
  应用 next.config 按路径忽略 Dynamic filesystem / NFT list。

- **pam,brain-oauth:** 修复语言切换后被 query/cookie 拉回 ([d85524e](https://github.com/qlover/brain-toolkit/commit/d85524ea8eee667669a5a079e19fddb1f0f3fbd8)) ([#196](https://github.com/qlover/brain-toolkit/pull/196))

  切换时写入 NEXT_LOCALE，并去掉冲突的 locale/ui_locales；
  pam middleware 仅在无路径语言前缀时才采用 query 语言偏好。

## 3.0.0

### Major Changes

#### ✨ Features

- **pamenv:** pull/render 脱敏与 push 覆盖/--unset，并加固无基线安全 ([bb5821b](https://github.com/qlover/brain-toolkit/commit/bb5821b60f6767404c0203a81c4cba97cbf4db94)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - feat(pamenv): pull/render 脱敏落盘，push 支持覆盖与 --unset

  敏感值永不写明文；文件 push 缺键即删，空/占位符 keep。
  brain-oauth 的 dev 脚本改用 pamenv run 注入本地环境。
  - fix(pamenv): 无基线单边保留，-y 自动标敏感且大删仍确认

  避免首次 push/pull 误删对侧独有键；启发式敏感标记与大变更刹车。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pamenv:** @pamenv/next 注入插件，支持 debug 与 envPriority ([258a07c](https://github.com/qlover/brain-toolkit/commit/258a07cea3d59cb1a004b960580641979ea894a2)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - feat(pamenv): 增加 @pamenv/next，brain-oauth 开发不再包一层 run

  导出 injectPamenvProcessEnv，Next 配置用 createPamenvPlugin 在加载前注入。
  brain-oauth 仅在 localhost 的 next dev 拉取 local 环境。
  - feat(pamenv): inject/next 默认安静，debug 才打元数据日志

  程序化注入默认不打印 Using config / 键名 / baseUrl；安全警告仍输出。
  - feat(pamenv): 支持 envPriority，本地可临时覆盖远程变量

  默认 remote；local 时按 process → .env\* → PAM，占位符仍 resolve 明文。
  - chore(pamenv-next): 开放 npm 发布配置

  去掉 private，补齐 publishConfig / repository，依赖改为 workspace:^。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pamenv:** 增加 @pamenv/vite，并支持本地登录提示与公开前缀配置 ([b7bf305](https://github.com/qlover/brain-toolkit/commit/b7bf305e169190e3873f08b3d8320ca61bb58155)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - feat(pamenv): 增加 @pamenv/vite，dev 可直接注入 PAM 环境

  Vite 插件在 config 早期钩子写入 process.env；默认仅 serve。
  - feat(pamenv): 本地未登录提示与可配置公开前缀告警

  未登录时提示 pamenv login --local；扩展客户端前缀检测，并支持 clientPublicPrefixes。
  - docs(pamenv-next): 补充项目本地 .pam 登录说明
  - docs(pamenv-vite): 补充本地登录与 clientPublicPrefixes
  - feat(pamenv-vite-app): 增加 @pamenv/vite 验证示例应用
  - fix(workspace): 锁定 @types/react，修复 Heroicons 类型报错

  pamenv-vite-app 曾拉起 @types/react 19.3，导致 pam/brain-oauth
  中 Heroicons 无法赋给 ComponentType<SVGProps>。对齐示例应用依赖，
  并在 pnpm overrides 中固定 19.2.2。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

## 2.4.0

### Minor Changes

#### ✨ Features

- **brain-oauth:** userinfo 返回登录环境 brain_env ([d191742](https://github.com/qlover/brain-toolkit/commit/d191742e37c9600d9e485048b049750c5ae4dee9)) ([#177](https://github.com/qlover/brain-toolkit/pull/177))

  sub 按 Brain 环境区分，接入方需要知道该身份属于哪个环境；
  值取自签发 access token 时记录的环境。

## 2.3.0

### Minor Changes

#### ✨ Features

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

- **next-app-kit:** 新增公共包并迁移 pam ([8d68816](https://github.com/qlover/brain-toolkit/commit/8d6881642b4b9d16265dd282c3756b650b89a72f)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/01-next-app-kit-pam：
  - feat(next-app-kit): 新增公共包，迁入 PAM 通用工具与组件
  - feat(pam): Brain 登录改用身份关联表，不再以 sub 作为用户 id
  - fix(next-app-kit): 个人请求日志仅返回当前用户的记录

- **brain-oauth:** 独立用户表并合并 SQL 脚本 ([ecc97a3](https://github.com/qlover/brain-toolkit/commit/ecc97a398872d1cc2c968b55f6df2f446d4902e8)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/02-brain-oauth-local-users：
  - feat(brain-oauth): 独立用户表 brain_oauth_users，移除 Supabase Auth 依赖
  - chore(sql): 每个应用合并为单一 SQL 脚本

- **next-app-kit:** 权限、授权记忆、站点设置与 CORS 入包 ([39ad235](https://github.com/qlover/brain-toolkit/commit/39ad2350fe059127c87679ea21b31524f6f2c00e)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/03-next-app-kit-settings-perms：
  - feat(next-app-kit): 权限体系入包，brain-oauth 后台按 Brain 管理员放行
  - feat(next-app-kit): 按设备记住授权与授权页账号切换入包，同步 brain-oauth
  - feat(next-app-kit): 站点设置与 CORS 入包，brain-oauth 支持后台配置 CORS

- **brain-oauth:** 页面按 Brain 原型重做 ([843ec3e](https://github.com/qlover/brain-toolkit/commit/843ec3e980e6f9b059b0f154bd0646b728f83328)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/04-brain-oauth-ui-redesign：
  - refactor(brain-oauth): 移除后台多语言，文案只用构建时生成的 JSON
  - feat(brain-oauth): 去掉注册与忘记密码，页头与后台显示 Brain logo
  - docs(brain-oauth): 按 Brain 风格重构页面原型
  - docs(brain-oauth): 原型全部标记为已确认
  - feat(brain-oauth): 登录页按 Brain 原型重做并接入手机验证码登录
  - refactor(brain-oauth): 移除 pink 主题，只保留浅色 / 暗色 / 跟随系统
  - feat(brain-oauth): 授权确认页按 Brain 原型重做，登录页显示授权应用
  - feat(brain-oauth): 首页按 Brain 原型重做，Brain 页头支持导航与登录态
  - feat(brain-oauth): 开发者控制台按 Brain 原型重做
  - fix(brain-oauth): footer 贴底并显示版本号，弹窗改为遮罩层滚动
  - docs(brain-oauth): 补充文档、测试台、后台、关于、404 页面原型
  - docs(brain-oauth): 文档、测试台、后台、关于、404 原型标记为已确认
  - feat(brain-oauth): 404 页面按 Brain 原型重做
  - feat(brain-oauth): 关于页按 Brain 原型重做
  - feat(brain-oauth): 集成文档页按 Brain 原型重做
  - feat(brain-oauth): 测试台按 Brain 原型重做
  - feat(brain-oauth): 管理后台按原型改为 Brain 风格
  - fix(brain-oauth): 管理后台 i18n 占位符改为 ICU 字面量
  - feat(brain-oauth): 顶部为 Brain 管理员显示管理后台入口
  - feat(brain-oauth): 管理后台入口移入头像下拉菜单

- **brain-oauth:** Brain API 后台配置与多登录环境 ([796e424](https://github.com/qlover/brain-toolkit/commit/796e424966b5e745a6b9c9223bd01db872e810a7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/08-brain-oauth-brain-api-envs：
  - feat(brain-oauth): 后台支持配置 Brain API 请求地址
  - feat(brain-oauth): Brain API 后台配置改为按 BrainUserGatewayConfig 定义
  - feat(brain-oauth): Brain API 配置改为表单交互
  - feat(brain-oauth): 登录页支持切换 Brain 登录环境
  - refactor(brain-oauth): 关联表改用 brain_env 列区分登录环境
  - feat(brain-oauth): 按环境配置代理接口、显示登录环境并加速 envs

#### 🐞 Bug Fixes

- **brain-oauth:** 登录后跳转只允许同源地址 ([046d634](https://github.com/qlover/brain-toolkit/commit/046d6349c65b046fca1a3f73208d4f10c364cb6c)) ([#170](https://github.com/qlover/brain-toolkit/pull/170))

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。

- **brain-oauth:** 管理员权限限定在指定 Brain 环境 ([152d0bb](https://github.com/qlover/brain-toolkit/commit/152d0bbd87476f9a54d25f0c2358e05e73e8c5ad)) ([#170](https://github.com/qlover/brain-toolkit/pull/170))

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **brain-oauth:** 用户身份、邮箱与手机号同步修复 ([800e5f9](https://github.com/qlover/brain-toolkit/commit/800e5f90b4ac39d2780a809204e1f389ba2e647d)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/05-brain-oauth-identity-fixes：
  - fix(brain-oauth): 手机号登录后同步 phone 到本地用户表
  - fix(brain-oauth): 登录时合并 extra，链接表不再冗余存资料
  - fix(brain-oauth): 本地邮箱只认 Brain 账号邮箱，避免跨账号冲突
  - fix(brain-oauth): 邮箱登录时释放被其他账号占用的本地邮箱
  - fix(brain-oauth): 无真实邮箱时 email 存 NULL，不再写合成邮箱
  - fix(brain-oauth): userinfo 拒绝无效 token，资料未变时跳过写库

- **brain-user:** HTTP status >= 400 统一返回 BrainUserHttpError ([56790aa](https://github.com/qlover/brain-toolkit/commit/56790aade2b598647df5633b2690cd829b114716)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/07-brain-user-http-error：
  - fix(brain-user): HTTP status >= 400 统一返回 BrainUserHttpError

- 修复代码审查发现的 4 个高危问题 ([9f68724](https://github.com/qlover/brain-toolkit/commit/9f687248862cfb01a7569a32d5941e4da74a74d7)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))
  - fix(next-app-kit): 登录审计日志改用 service-role 写入

  user_id 写入后，cookie 客户端受 RLS 限制（user_id = auth.uid()），
  Brain 等非 Supabase 会话下 auth.uid() 为空，登录 / 退出会因写日志失败而报错。
  - fix(brain-oauth): 登录后跳转只允许同源地址

  returnTo 原样跳转，?redirect=https://外站 登录成功后会跳出站点；
  非同源地址改为回落到开发者控制台。
  - fix(brain-oauth): 管理员权限限定在指定 Brain 环境

  登录环境可选后，任一环境（如 development）的 Brain admin 都能进入
  本站后台。新增 BRAIN_ADMIN_ENVS，仅在这些环境（默认为配置的默认
  环境）保留 admin 角色，其余环境降级为普通用户。
  - fix(next-app-kit): 清空的角色权限不再回退默认值，CORS 缓存加 TTL
  * 加载角色权限时为 DB 中无分配的角色写入空数组，避免清空后回退到
    代码默认权限；分配表为空时也标记已加载，不再每次请求都查库
  * getOrSet 被 removeItem/setItem 打断后不再回写旧结果，修复失效后
    旧 CORS 配置覆盖新值的竞态
  * CORS 配置缓存增加 TTL（默认同 snapshot 60s），多进程下最终一致

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

#### ♻️ Refactors

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

- **brain-oauth:** 头部去掉独立退出按钮 ([3e01827](https://github.com/qlover/brain-toolkit/commit/3e0182746f3181302112a8556127d694e436ffa3)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/09-brain-oauth-header-cleanup：
  - refactor(brain-oauth): 头部去掉独立退出按钮

#### 🚀 Performance

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

- **brain-oauth:** 接口加速，请求日志只记失败 ([0bfdc0e](https://github.com/qlover/brain-toolkit/commit/0bfdc0e4daae231e94c949cbdd66b1d081a303a6)) ([#169](https://github.com/qlover/brain-toolkit/pull/169))

  squash 自 split/06-brain-oauth-perf-logs：
  - fix(brain-oauth): API 请求日志仅记录失败
  - perf(brain-oauth): 对齐 pam 接口加速与请求日志

## 2.2.0

### Minor Changes

#### ✨ Features

- **pam:** 接入 next-kit 1.4，Session 邮箱可空并带 name/phone ([f728dd6](https://github.com/qlover/brain-toolkit/commit/f728dd660005fe6dac33c3a614683fd1cc7c0f47)) ([#139](https://github.com/qlover/brain-toolkit/pull/139))

  升级 next-kit/oauth-wrapper；业务邮箱进 session，占位邮箱仅用于 mint 修复。

- **pam:** 删除项目移至通用设置危险区 ([014ea86](https://github.com/qlover/brain-toolkit/commit/014ea86862a4c117d1b514c88c56bc4715921a21)) ([#120](https://github.com/qlover/brain-toolkit/pull/120))

  详情页顶栏去掉删除按钮，改到 General 危险区域；确认框默认文案走 i18n；升级 next-kit 至 ^1.1.0。

- **pam,brain-oauth:** create/update 支持 logo_uri 落库 ([ba126b4](https://github.com/qlover/brain-toolkit/commit/ba126b458bb7a6a2f06cce66fee3fb1e1632e610)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  本地扩展 Create/Update schema，Repo insert/update 写入 logo_uri（空串存 null）。

- **pam,brain-oauth:** developer apps 补齐 logo 预览与列表展示 ([c57a9dd](https://github.com/qlover/brain-toolkit/commit/c57a9dd76642c7ab61dfb055f79a4b02f883465e)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  表单增加 logo URL 与预览；列表展示头像与可点击 client_uri，并补充 i18n。

#### 🐞 Bug Fixes

- **react-kit:** useStore 改 ReadableStore，并迁出 next-kit 引用 ([8e100de](https://github.com/qlover/brain-toolkit/commit/8e100de477dffe97335d2e04e0a666ecb3f028a8)) ([#153](https://github.com/qlover/brain-toolkit/pull/153))

  避免与 pam 双份 corekit-bridge 类型冲突；corekit 相关改为 peer。
  pam / brain-oauth 的 useStore 统一从 @brain-toolkit/react-kit 导入。

- **react-kit:** workspace 导出源码，修复 Next 找不到模块 ([24ed42e](https://github.com/qlover/brain-toolkit/commit/24ed42e035b28b8d06dd650cf1d154d4cb82a8a7)) ([#153](https://github.com/qlover/brain-toolkit/pull/153))

  monorepo / CI 未先 build dist 时，指向 src + transpilePackages；
  publishConfig 仍发 dist。nx build 增加 dependsOn ^build。

- **pam,brain-oauth:** 修复 rotate-secret URL 拼错导致 405 ([ef87e65](https://github.com/qlover/brain-toolkit/commit/ef87e65976403981978830408066cb0be7e8c071)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  apiClientRotateSecret 改为基于 API_CLIENTS_ROTATE_SECRET 生成路径，避免 POST 打到 detail 路由。

- **pam,brain-oauth:** 优化 developer apps 弹窗交互并修校验 ([1ebc86e](https://github.com/qlover/brain-toolkit/commit/1ebc86e983b72995cc89fb8014270c7dccdb435b)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  编辑弹窗改为可滚动 sheet 与单行底栏；修正空 redirect URI 校验文案、详情加载竞态与 logo 破损态。

## 2.1.0

### Minor Changes

#### ✨ Features

- **pamenv,pam:** 本地 CLI 隔离、API 错误 i18n 与 create_source ([3b93564](https://github.com/qlover/brain-toolkit/commit/3b93564206632da970426a37704642640b59f8f0)) ([#114](https://github.com/qlover/brain-toolkit/pull/114))

  支持 pamenv --local/--url/--domain 与 cwd .pam 隔离；结构化 PamCliApiError
  与 locale 缓存；将基础设施错误归一为 api:server\_\_error；CLI 建项走 admin
  客户端规避 RLS；pam_projects.create_source 记录创建来源（0=web，1=cli，2=fork）。

- **brain-oauth:** add timeZone support and improve error handling ([ae09ff2](https://github.com/qlover/brain-toolkit/commit/ae09ff20deacef4004b38c85998343c488cf3bbf)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))
  - Added timeZone="Asia/Shanghai" to NextIntlClientProvider in layout and \_app components.
  - Enhanced error handling in request.ts to log specific error codes for missing messages and environment fallbacks.
  - Updated ThemeProvider to ClientThemeProvider to prevent FOUC issues.
  - Modified BootstrapsProvider to include pathname during startup.
  - Adjusted LanguageSwitcherPages to disable button based on mounted state instead of router readiness.

- **brain-oauth:** 接入本地身份映射与 oauth-wrapper 0.7 API ([987ba86](https://github.com/qlover/brain-toolkit/commit/987ba86962637036a922e616c8c08e4befac6f1c)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  将上游 IdP 用户落到 auth.users + links，并适配 IdentityStore / providerRefreshToken 等新契约。

#### 🐞 Bug Fixes

- **brain-oauth:** 修复 Next.js 下 Brain 登录 POST body 丢失 ([39d0240](https://github.com/qlover/brain-toolkit/commit/39d02400bff532d013af4d0721f5fa76866c8828)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  fe-corekit 的 fetch(Request) 在 Next 服务端会丢 body，导致 Brain API
  返回字段必填并被误判为 too_frequently。改为 unwrap 成 fetch(url, init)。

- **brain-oauth:** Pages 控制台退出后正确回到登录页 ([fd11dd3](https://github.com/qlover/brain-toolkit/commit/fd11dd3733b794107f4d8b9f3c82380be638b8fb)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  挂载 AppBridgePages，使 RouterService.gotoLogin 在 Pages 路由下可硬跳转。

#### ♻️ Refactors

- **brain-oauth:** 登录页暂时仅保留密码登录 ([adba00d](https://github.com/qlover/brain-toolkit/commit/adba00dc3ee133d879a4522aca31a3d78f859890)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  服务端 OTP 仍为 stub，先从 UI 隐藏手机/邮箱验证码入口，避免无效操作。

## 2.0.0

### Major Changes

#### ✨ Features

- **pam:** Implement runWithOAuthJson for standardized OAuth responses ([eaa47a2](https://github.com/qlover/brain-toolkit/commit/eaa47a234eefcff74053239bc8a82c9ee83d4256)) ([#94](https://github.com/qlover/brain-toolkit/pull/94))

  Added runWithOAuthJson method to handle OAuth token, userinfo, and revoke endpoints, returning flat RFC JSON without the { success, data } envelope. Updated relevant routes to utilize this new method for improved compatibility with standard OAuth clients like Supabase.

#### 🐞 Bug Fixes

- **pam,brain-oauth:** 修复 next-kit 迁移后的类型与构建错误 ([ceb595a](https://github.com/qlover/brain-toolkit/commit/ceb595a495437c886956738be796d132d95c8322)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  放开 PAMSupabaseRepo.search 以支持 ilikeOr；transpile next-kit 并统一 corekit-bridge 版本，避免 ESM 目录导入失败。

- **pam,brain-oauth:** 修复 Pages SSG 时 next-intl Context 不一致 ([97cae46](https://github.com/qlover/brain-toolkit/commit/97cae46f938c5e4003e2c47b588a7b7b64425d89)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  i18n hook 改回 app 内调用 next-intl，只复用 kit 的 TranslateI18nUtil，避免预渲染 /about 等页时空 Error。

- **pam,brain-oauth:** 中间件进页门禁并修复 Pages 主题闪烁 ([a5bdd08](https://github.com/qlover/brain-toolkit/commit/a5bdd08b95389b00abe5e6766e052b2a1b1bae0a)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  以 LOGINED_PAGES 为唯一进页鉴权，去掉 WithUserAuth 全屏门；Pages 补 favicon 与主题初始化脚本，主题菜单按偏好选中并同步 brain-oauth。

- **brain-oauth:** 恢复 Brain logo，避免误用 pam favicon ([0078403](https://github.com/qlover/brain-toolkit/commit/00784037a47797c0ae5e4c6be2eaf0cf27849284)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  Pages favicon 改回 brain-oauth 自有脑形 logo，并恢复 public/logo.svg。

- **brain-oauth:** Pages favicon 改用 Brain logo ([0677dea](https://github.com/qlover/brain-toolkit/commit/0677deafa906592572e95a963304ecd0d9f0df60)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

- **brain-oauth:** App Router 使用 Brain logo 作为站点图标 ([428b557](https://github.com/qlover/brain-toolkit/commit/428b5577c0f09610e74731ef37187d5a377091ee)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  首页走 App Router，需 src/app/icon.svg；仅改 Pages \_document 无法更新标签页图标。

- **brain-oauth:** favicon 随系统亮暗在黑白间切换 ([23cdd76](https://github.com/qlover/brain-toolkit/commit/23cdd76d5f53484d74a2f57f5ae64e0b814a58fc)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  使用 SVG prefers-color-scheme；去掉会栅格化的 app/icon.svg，改为 metadata 引用 public/favicon.svg。

- **pam,brain-oauth:** ThemeSwitcher 使用 SupportedTheme 泛型 ([b1d3029](https://github.com/qlover/brain-toolkit/commit/b1d3029e15a7b0f473db17ae498d9a57565a8199)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  useTheme 默认不含 pink，导致 setTheme 类型报错。

- **pam,brain-oauth:** 恢复误改样式并同步去掉裸 hidden ([cc20228](https://github.com/qlover/brain-toolkit/commit/cc20228ab5b593c0596e87e11364cbcce25ecb08)) ([#95](https://github.com/qlover/brain-toolkit/pull/95))

  还原登录表单 max-w-[420px] 与 PAMForm 圆角；brain-oauth 仅替换 hidden 写法。

#### ♻️ Refactors

- **brain-oauth:** 迁移至 @qlover/next-kit 并清理无用代码 ([f55d54c](https://github.com/qlover/brain-toolkit/commit/f55d54c310fd2dc3534ad767c7e0d103b3f5c485)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  与 pam 对齐复用 next-kit，删除应用内重复模块及未接线的死代码。

- **oauth:** Simplify user info response structure ([d49b7f1](https://github.com/qlover/brain-toolkit/commit/d49b7f169a1d95fbf4e1e6d62820af2a2867e5dc)) ([#94](https://github.com/qlover/brain-toolkit/pull/94))

  Updated the user info response in the GET method to directly spread the user object, while ensuring the email_verified field is set to true. This change streamlines the response format for better compatibility with OAuth clients.

## 1.3.0

### Minor Changes

#### 🐞 Bug Fixes

- **apps:** 稳定 Dropdown 定位并消除首次展开闪动 ([c8d5514](https://github.com/qlover/brain-toolkit/commit/c8d5514c4282afe7eb7b77fcd11a01ff912ab466)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  先按最终 minWidth 测量再显示，并忽略 ResizeObserver 首次回调，避免打开时位置跳动。

#### ♻️ Refactors

- **apps:** replace shell antd with lightweight UI primitives ([c4f7c55](https://github.com/qlover/brain-toolkit/commit/c4f7c55a1efaf7b90b204853d52263357870c77e)) ([#85](https://github.com/qlover/brain-toolkit/pull/85))

  Align brain-oauth and pam with fe-base: local Button/Dropdown/Tooltip/Table,
  antd-free ClientRootProvider, and drop global antd CSS from the app shell.

- **brain-oauth:** streamline ESLint configuration and update project structure ([033e96e](https://github.com/qlover/brain-toolkit/commit/033e96e306aa0dda96060ef0195769fec7191fdd)) ([#84](https://github.com/qlover/brain-toolkit/pull/84))
  - Removed references to 'examples' in ESLint and release configurations, focusing on 'apps' for better clarity.
  - Updated ESLint rules to include 'apps/\*_/_.{ts,tsx}' for linting within the apps directory.
  - Adjusted package.json scripts to exclude 'examples' and ensure proper linting and type-checking processes.
  - Introduced new files and configurations for the brain-oauth application, including .env.template, .gitignore, and README documentation.
  - Enhanced project structure by adding necessary configurations for Next.js and Tailwind CSS integration, improving overall maintainability and developer experience.

## 1.2.1

### Patch Changes

#### ✨ Features

- **brain-user:** enhance logging in BrainUserGateway and add type guard for frequent login attempts ([5fd5998](https://github.com/qlover/brain-toolkit/commit/5fd5998de84a96e2c8848471884d2e95b24e0a8c))

- **brain-oauth:** refactor BrainUserOAuthProvider and BrainUserGateway to improve logging and error handling ([ac08ac3](https://github.com/qlover/brain-toolkit/commit/ac08ac3f7cd14ec649a6505f223581fd6ff0df70))

- **brain-oauth:** enhance error handling in OAuth providers and update .gitignore for robots.txt ([ed59877](https://github.com/qlover/brain-toolkit/commit/ed59877b20eeba1425063e3356015ddb14cb2e7e))

- **brain-oauth:** add architecture and demo sections with descriptions for improved documentation ([936eca1](https://github.com/qlover/brain-toolkit/commit/936eca1bc82ea5ca350f4e9d7ec363abaf90dc9f))

- **brain-oauth:** update UserService and AppUserGateway to use GatewayResult for improved error handling and response structure ([4b5d396](https://github.com/qlover/brain-toolkit/commit/4b5d396cfac542e441e75389d848edfd2f9686b0))

- **brain-user:** refactor BrainUserGateway to use GatewayResult type and add error handling; introduce BrainUserIdentifier for consistent error management ([a93bdba](https://github.com/qlover/brain-toolkit/commit/a93bdba5ff73fbeee241d2f03d5b2f760de27254))

- **brain-oauth:** implement phone OTP login functionality with related components and API routes ([97418b6](https://github.com/qlover/brain-toolkit/commit/97418b6fdda2b5a25abcc1de0bcb11473153d621))

- **brain-oauth:** integrate Brain User proxy configuration ([41f519a](https://github.com/qlover/brain-toolkit/commit/41f519a21c43c2844c3b42168c5ad85ce43911ae))
  - Added new environment variables for Brain User proxy base URL and endpoints in the `.env.template`.
  - Updated `ServerConfig` to include parsing for the new proxy settings.
  - Enhanced `BrainUserAdapter` to utilize the proxy configuration for API requests, improving integration with the Brain API.
  - Updated `SeedServerConfigInterface` to define the new properties for proxy configuration.

  These changes enhance the flexibility and configurability of the Brain OAuth application, allowing for better integration with the Brain User service.

- **brain-oauth:** Enhance internationalization identifiers for Brain OAuth ([0e1147e](https://github.com/qlover/brain-toolkit/commit/0e1147e4abd4e19f8662a56529cd12b82bbcdc32))
  - Updated descriptions for various API error identifiers to provide clearer context related to Brain OAuth operations.
  - Improved action labels for admin data-table components, enhancing usability in user management and OAuth audit logs.
  - Refined UI identifiers for common actions and validation messages across the Brain OAuth portal, ensuring consistency and clarity.
  - Enhanced page identifiers and descriptions for various sections, including the about page, developer console, and user registration, to better reflect the Brain OAuth service's purpose and functionality.

  These changes improve the overall user experience and maintainability of the internationalization framework within the Brain OAuth application.

- **brain-oauth:** Update OAuth wrapper and server configuration ([24e8416](https://github.com/qlover/brain-toolkit/commit/24e84168cd3845c4955ec2f1a34f7d51ab5e9f79))
  - Added `@qlover/oauth-wrapper` dependency to enhance OAuth functionality.
  - Updated environment variables in `.env.template` to include CORS settings for allowed origins and methods.
  - Modified server configuration to parse new CORS-related environment variables.
  - Adjusted development and production ports in `package.json` for consistency.
  - Refactored `NextApiServer` to improve request logging and context handling.
  - Introduced a new `BrainUserAdapter` for better integration with the Brain API, encapsulating user authentication and profile retrieval.

  These changes improve the OAuth implementation and enhance server configuration for better security and flexibility.

- **brain-oauth:** Add OAuth integration documentation and routing ([ba17aa8](https://github.com/qlover/brain-toolkit/commit/ba17aa80b46c4b8b2437ef066deb24c9a286000e))
  - Introduced a new OAuth integration documentation page with detailed content on the authorization code flow, endpoints, and PKCE.
  - Updated routing to include a new public documentation route for OAuth.
  - Enhanced internationalization support for the new documentation page, including titles, descriptions, and content in multiple languages.
  - Updated existing components to link to the new OAuth documentation, improving accessibility for developers.

  These changes provide comprehensive guidance for developers integrating with the Brain OAuth system, enhancing the overall developer experience.

- **brain-oauth:** Implement PKCE support for public clients ([e785d8a](https://github.com/qlover/brain-toolkit/commit/e785d8aeae9df2bb0d7b3482eb4b3c7457687630))
  - Added PKCE (Proof Key for Code Exchange) functionality to enhance security for public OAuth clients.
  - Updated OAuth authorization and token services to validate and process PKCE parameters.
  - Introduced new utility functions for PKCE challenge generation and verification.
  - Enhanced test coverage for PKCE scenarios in OAuth services and utilities.
  - Updated database schema to accommodate PKCE-related fields in authorization codes and clients.

  These changes improve the security of the OAuth flow for public clients, ensuring that authorization codes cannot be intercepted and reused without the correct code verifier.

- **brain-oauth:** Refactor error handling and localization in OAuth services ([6be4343](https://github.com/qlover/brain-toolkit/commit/6be43433bc8a812508c1dfcf8e37483d29320e4a))
  - Updated error handling in OAuth services to utilize new localization keys for better clarity and consistency.
  - Enhanced the OAuthTokenError and OAuthUserInfoError classes to include i18n error identifiers.
  - Adjusted API responses in token and userinfo routes to return localized error messages.
  - Removed deprecated components related to developer apps, streamlining the codebase.

  These changes improve the user experience by providing clearer error messages and enhancing the maintainability of the OAuth services.

- **brain-oauth:** Rename dashboard apps route to developer apps ([ec9742e](https://github.com/qlover/brain-toolkit/commit/ec9742e63ad53590d456a62282258317edf9ac76))
  - Updated the route constant from `ROUTE_DASHBOARD_APPS` to `ROUTE_DEVELOPER_APPS` for better clarity.
  - Adjusted related imports and references across routing and UI components to reflect the new naming convention.
  - Ensured consistency in localization for the updated route.

  These changes enhance the clarity of the routing structure, aligning it with the intended functionality of the application.

- **brain-oauth:** Enhance request logging with record type ([af888b1](https://github.com/qlover/brain-toolkit/commit/af888b17a916ec1b6b2918cd73863e795888c543))
  - Added `record_type` column to `request_logs` table for categorizing log entries.
  - Updated `NextApiServer` to include `record_type` in log events.
  - Introduced utility functions to resolve log record types based on request paths.
  - Modified `RequestLogsRepository` and related interfaces to accommodate the new `record_type`.
  - Created new utility functions for logging OAuth-related requests.

  These changes improve the granularity of request logging, allowing for better tracking and analysis of OAuth-related traffic.

- **brain-oauth:** Enhance OAuth playground and developer UI components ([10e13f7](https://github.com/qlover/brain-toolkit/commit/10e13f7693de02809c9c90b039d4a66d0504807a))
  - Added a requestId getter in BootstrapServer for tracking server invocations.
  - Introduced a new simulated callback footer note in the OAuth playground for better user guidance.
  - Updated DeveloperAppsPage and related components to include improved UI styles and functionality.
  - Implemented DeveloperConfirmDialog and DeveloperOverlayModal for better user interactions during app management.
  - Refactored various components to utilize shared styles for consistency across the OAuth developer interface.

  These changes improve the usability and visual consistency of the OAuth playground and developer management features, enhancing the overall developer experience.

- **brain-oauth:** Introduce OAuth playground feature with validation and testing utilities ([b6b787b](https://github.com/qlover/brain-toolkit/commit/b6b787ba03b66783883228db039603d24091dde7))
  - Added a new OAuth playground page for in-app testing of OAuth flows, including authorization and token exchange.
  - Implemented utility functions for building authorization URLs and parsing OAuth callback responses.
  - Created API route for validating OAuth parameters against registered clients.
  - Developed comprehensive tests for the OAuth playground utilities to ensure functionality and reliability.
  - Enhanced localization support for the OAuth playground interface, including titles, descriptions, and user instructions.

  This commit significantly improves the developer experience by providing a dedicated environment for testing OAuth flows and validating parameters, ensuring a smoother integration process for developers.

- **brain-oauth:** Add testing framework and implement OAuth token and userinfo service tests ([11a8cbb](https://github.com/qlover/brain-toolkit/commit/11a8cbb840efbc63e5cf679d54867e0f8a4aab81))
  - Introduced Vitest as the testing framework for the project.
  - Added tests for the OAuth token exchange functionality, covering various scenarios including successful exchanges and error handling.
  - Implemented tests for the userinfo endpoint, validating the retrieval of user claims and error responses.
  - Created utility tests for parsing Bearer tokens and OAuth token requests to ensure proper functionality.

  This commit enhances the test coverage for the OAuth implementation, ensuring reliability and correctness in the authentication flow.

- **brain-oauth:** Implement userinfo endpoint for OAuth 2.0 ([60525b4](https://github.com/qlover/brain-toolkit/commit/60525b4093693836017adb32bf75a0906d4c4b5f))
  - Added OAuthUserInfoController to handle userinfo requests at the `/userinfo` endpoint.
  - Introduced OAuthUserInfoService to validate Bearer access tokens and retrieve user profiles.
  - Implemented error handling for invalid tokens using OAuthUserInfoError.
  - Created utility functions for parsing Bearer tokens and formatting error responses.
  - Updated routing configuration to include the new userinfo endpoint.

  This commit enhances the OAuth 2.0 implementation by providing a standardized way to access user profile information for authenticated clients.

- **brain-oauth:** Enhance developer console with new features and localization support ([72c25e2](https://github.com/qlover/brain-toolkit/commit/72c25e221088ca158d763ea491562b7d2e27037a))
  - Updated OAuthClientsController to resolve the authenticated user's ID directly from the user session.
  - Added new localization keys for the developer console, including subtitles and modal titles for client credentials.
  - Introduced a new CopyableCredential component for displaying and copying client credentials.
  - Enhanced the DeveloperAppsPage with loading states and improved error handling for API calls.
  - Created OAuthClientCredentialsModal for displaying client credentials with copy functionality.
  - Refactored routing components to support the new AppRoutePage structure, improving modularity and maintainability.

  This commit significantly improves the developer experience by adding essential features and enhancing localization support in the Brain OAuth application.

- **brain-oauth:** Implement OAuth client management features ([cab1af5](https://github.com/qlover/brain-toolkit/commit/cab1af5d19fbcd499584d31d4a0c7120e95bb0e6))
  - Added a new developer console for managing OAuth clients, including listing, creating, updating, and deleting clients.
  - Developed the OAuthClientsController to handle API requests related to OAuth clients.
  - Introduced OAuthClientsService for business logic and interaction with the OAuthClientsRepository.
  - Created API routes for client operations, including endpoints for listing clients, creating new clients, and managing client secrets.
  - Implemented localization support for the developer console interface in both Chinese and English.
  - Enhanced the UI with responsive design and dark/light theme support.

  This commit establishes a comprehensive management system for OAuth clients, improving developer experience and functionality in the Brain OAuth application.

- **brain-oauth:** Implement OAuth token exchange functionality ([6e55c44](https://github.com/qlover/brain-toolkit/commit/6e55c445e53aed78f1a8a4b6814b72b7f5303a1a))
  - Added OAuthTokenController to handle token exchange requests at the `/oauth/token` endpoint.
  - Developed OAuthTokenService for processing authorization codes and refresh tokens, including validation and error handling.
  - Introduced OAuthRefreshTokensRepository for managing refresh tokens, including creation and revocation.
  - Implemented utility functions for hashing client secrets and parsing OAuth token requests.
  - Enhanced routing configuration to support the new token endpoint and middleware for OAuth machine routes.

  This commit establishes a critical component of the OAuth 2.0 flow, enabling secure token exchanges for client applications.

- **brain-oauth:** Implement OAuth authorization flow with consent handling ([c55bc12](https://github.com/qlover/brain-toolkit/commit/c55bc124c8616941f0ef443f6c0bc384ce1bc76a)) ([#47](https://github.com/qlover/brain-toolkit/pull/47))
  - Added OAuth authorization page prototype in HTML, featuring a responsive design and localization support for Chinese and English.
  - Implemented OAuthConsentController and OAuthConsentService to handle user consent submissions.
  - Created repositories for managing OAuth authorization codes and clients, ensuring secure storage and retrieval.
  - Developed utility functions for building OAuth redirect URLs and parsing scope lists.
  - Integrated validation for OAuth query parameters and consent body using Zod schemas.
  - Enhanced routing and i18n mapping to support the new OAuth consent flow.

  This commit establishes a foundational structure for the OAuth 2.0 authorization process, improving user experience and security in the Brain OAuth application.

- **brain-oauth:** Implement home page prototype with localization and enhanced UI components ([f68d4ec](https://github.com/qlover/brain-toolkit/commit/f68d4ecafa1f1dd7bffcc4a196bb9db34ead148e)) ([#46](https://github.com/qlover/brain-toolkit/pull/46))
  - Added a new home page prototype in HTML format, featuring a responsive design and dark/light theme support.
  - Introduced localization for the home page, including titles, descriptions, and navigation elements in both Chinese and English.
  - Created new UI components for the home page, including a header navigation, hero section, features display, and call-to-action sections.
  - Updated routing and i18n mapping to support the new home page structure and navigation links.
  - Refactored existing components to improve modularity and maintainability, including the addition of shared header styles.

  This commit establishes a foundational layout for the Brain OAuth application, enhancing user experience and accessibility.

- **brain-oauth:** implement OAuth middleware with Brain API integration ([d1c0de0](https://github.com/qlover/brain-toolkit/commit/d1c0de0129a3e3dab07eb8c870669e070c7a3852)) ([#45](https://github.com/qlover/brain-toolkit/pull/45))
  - Added BrainUserAdapter for handling OAuth token and user info flows.
  - Created BrainAuthController for managing user login and session management.
  - Introduced OAuthCredentialsRepository for storing and retrieving user credentials and refresh tokens.
  - Implemented BrainSessionService for managing session cookies and user authentication state.
  - Developed utility functions for token extraction and encryption.
  - Updated SQL schema to support new Brain OAuth tables and relationships.
  - Refactored API routes to include a new login endpoint for Brain OAuth verification.

  This commit establishes a comprehensive OAuth middleware setup, enhancing user authentication and session management capabilities.

- **brain-oauth:** refactor BrainAuthController and implement BrainAuthService for login handling ([0fddcd4](https://github.com/qlover/brain-toolkit/commit/0fddcd419e14892f37b66548e41770b0322922fc)) ([#45](https://github.com/qlover/brain-toolkit/pull/45))
  - Refactored BrainAuthController to utilize LoginValidator and BrainAuthService for login verification.
  - Introduced BrainAuthService to orchestrate login processes, including token exchange and user session management.
  - Created BrainAuthServiceInterface to define the structure for login verification.
  - Updated API route to streamline login request handling.
  - Removed deprecated code related to direct user credential handling in the controller.

  This commit enhances the separation of concerns in the authentication flow, improving maintainability and clarity.

- **brain-oauth:** enhance Brain OAuth documentation and refactor session management ([a45e65a](https://github.com/qlover/brain-toolkit/commit/a45e65affde0205fafd32c81969d945c783d2763)) ([#45](https://github.com/qlover/brain-toolkit/pull/45))
  - Updated the product requirements and technical design documentation to reflect the latest versioning and architectural changes.
  - Refactored UserController to streamline login handling by removing direct server authentication dependencies.
  - Introduced BrainSessionService for improved session management, including cookie handling and user session verification.
  - Updated ServerAuth to utilize BrainSessionService, ensuring a single source of truth for user authentication state.
  - Added utility functions for parsing and managing Brain session cookies, enhancing code clarity and maintainability.

  This commit improves the overall structure and documentation of the Brain OAuth implementation, facilitating better understanding and usage for developers.

- **brain-oauth:** add new example project with OAuth integration ([c4b6e46](https://github.com/qlover/brain-toolkit/commit/c4b6e4627d56ed629acf8fde95379ee9d68004ea))
  - Introduced a new example project for brain-oauth, featuring a complete setup with Next.js, TypeScript, and various configurations.
  - Added scripts for development and production environments in package.json.
  - Created essential files including .env.template, .gitignore, and ESLint configuration.
  - Implemented localization support with next-intl and structured the project for clear layering between server and client code.
  - Included README documentation in both English and Chinese to guide users through setup and usage.

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

#### 🐞 Bug Fixes

- **brain-oauth:** update default session key and correct footer text in OAuthPlayground ([6eeaa34](https://github.com/qlover/brain-toolkit/commit/6eeaa34f2d396d9cd3732839656e046462f029a2))

- **home-architecture:** wrap icons in span for consistent styling ([c1d3fb2](https://github.com/qlover/brain-toolkit/commit/c1d3fb26a78ed4f391f85be0011ed26c3ea67964))

- **brain-oauth:** Introduce PagesBridge component for enhanced routing ([89d3539](https://github.com/qlover/brain-toolkit/commit/89d3539591f9e4610e5d322d2a2de85e2ee6fcd8))
  - Added a new `PagesBridge` component to facilitate routing with locale support in the application.
  - Integrated `PagesBridge` into `AppRoutePagePages` to manage navigation based on the current locale.
  - Updated `RoutePageLayout` documentation to reflect the inclusion of `PagesBridge` in the top slot rendering.

  These changes improve the routing capabilities and internationalization support within the Brain OAuth application.

#### ♻️ Refactors

- **brain-oauth:** Merge code from next-oauth-wrapper ([a5841b4](https://github.com/qlover/brain-toolkit/commit/a5841b423f8bec5ae720e3a088a430a201d0539a))

- **brain-user:** remove example project files and clean up unused components ([761afa5](https://github.com/qlover/brain-toolkit/commit/761afa540e721b3cac6dc79eca2ddd16d51d0fba))
  - Deleted the entire `brain-user` example project, including all related files such as components, utilities, and configuration files.
  - Removed obsolete `.gitignore`, `README.md`, and `CHANGELOG.md` to streamline the repository.
  - This cleanup enhances the overall project structure and reduces clutter in the codebase.

- **brain-oauth:** Introduce header navigation components and update routing ([a6fd341](https://github.com/qlover/brain-toolkit/commit/a6fd3417e31b0e1e13e6512f7ff1b54aa8b490b6))
  - Added new `AppHeaderNav` and `AppHeaderNavPages` components for improved header navigation in the application.
  - Replaced the deprecated `HomeHeaderNav` with the new `AppHeaderNav` to streamline navigation across different pages.
  - Updated the `RoutePageLayout` and related components to conditionally render the header navigation based on the `showHeaderNav` prop.
  - Enhanced internationalization support for the new header navigation links, improving accessibility and user experience.

  These changes enhance the overall structure and usability of the application's header navigation.

- **brain-oauth:** Remove obsolete OAuth test files and update server structure ([82808fb](https://github.com/qlover/brain-toolkit/commit/82808fb197af55481790e848c8fbf7bba99d9700))
  - Deleted outdated test files for OAuth services and routes to streamline the testing environment.
  - Refactored the `NextApiServer` class to enhance context handling and logging capabilities.
  - Updated the `OAuthWrapperController` to utilize a new token encryption mechanism, improving security.
  - Introduced a new utility for mapping OAuth errors to internationalization keys, enhancing error handling consistency.

  These changes simplify the codebase and improve the maintainability of the OAuth implementation.

- **brain-oauth:** Update import paths and service structure for OAuth tests ([8f3aacc](https://github.com/qlover/brain-toolkit/commit/8f3aacc315f5045e5877e14a4a8efdae50c696ec))
  - Refactored import statements in test files to utilize the shared OAuth wrapper, enhancing code organization.
  - Updated service implementations to replace `OAuthAuthorizeService` and `OAuthUserInfoService` with `OAuthWrapperService`, improving consistency across the codebase.
  - Adjusted test cases for `OAuthTokenService` and related services to align with the new structure, ensuring maintainability and clarity.

  These changes streamline the OAuth testing environment and prepare the codebase for future enhancements.

- **brain-oauth:** Update import paths and clean up code structure ([4ab6f6d](https://github.com/qlover/brain-toolkit/commit/4ab6f6d7a077c0fea5376ccd89ee521ba17ee287))
  - Refactored import statements in various test files and service implementations to use updated paths from the shared OAuth wrapper.
  - Removed deprecated `BrainAuthController` and related interfaces, streamlining the codebase.
  - Introduced new `BrainOAuthRepository` to centralize OAuth client and token management, enhancing maintainability.
  - Added new utility functions for session management and improved session handling in the `BrainSessionService`.

  These changes improve code organization and prepare the codebase for future enhancements in the OAuth implementation.

- **brain-oauth:** Update OAuth user adapter implementation and tests ([8f2f0da](https://github.com/qlover/brain-toolkit/commit/8f2f0daf3aca356c67fb6525bf22d62a82df621c))
  - Replaced instances of `BrainUserAdapter` with `OAuthUserAdapterInterface` across services and tests to standardize the user adapter interface.
  - Updated test files for `OAuthTokenService` and `OAuthUserInfoService` to reflect the new adapter interface, enhancing maintainability and clarity.
  - Introduced a new `BrainUserAdapter` implementation to encapsulate Brain API interactions, improving separation of concerns.
  - Added a new `OAuthUserAdapterInterface` to define a consistent contract for user adapters, facilitating easier integration with different user systems.

  These changes streamline the OAuth implementation, making it more adaptable to future user provider integrations.

- **brain-oauth:** Clean up import statements and formatting in test files ([ba33874](https://github.com/qlover/brain-toolkit/commit/ba338749a65a7851cfc1b8632b6d6079f6494a6b))
  - Reformatted import statements for consistency across various test files.
  - Improved code readability by adjusting line breaks and indentation in test cases.
  - Enhanced maintainability of the codebase by streamlining the structure of test files.

  These changes contribute to a cleaner and more organized testing environment, making it easier for developers to navigate and understand the tests.

- **brain-oauth:** Improve code readability and organization ([ec146bd](https://github.com/qlover/brain-toolkit/commit/ec146bd7f9f16752dbf527d76f089e6406776623))
  - Reformatted import statements for better clarity and consistency across test files and services.
  - Enhanced method signatures with clearer parameter formatting in various service classes.
  - Streamlined code structure in utility functions and repository methods for improved maintainability.
  - Updated localization keys for better alignment with coding standards.

  These changes enhance the overall readability and maintainability of the codebase, making it easier for developers to navigate and understand the project structure.

- **brain-oauth:** Simplify client ID handling in API routes ([0610fcf](https://github.com/qlover/brain-toolkit/commit/0610fcf6181e7f129ab2b060bb93d81114ebb33d))
  - Updated API route handlers for GET, PUT, and DELETE methods to use a unified ClientIdRouteContext type for better readability and maintainability.
  - Replaced direct parameter access with destructured clientId from the context in the respective methods.
  - Enhanced the DELETE method to return a 400 status for unsuccessful operations, improving error handling.
  - Updated the DeveloperAppsPage to encode the clientId in the DELETE request, ensuring proper URL formatting.

  These changes streamline the code and improve the robustness of client management operations in the Brain OAuth application.
