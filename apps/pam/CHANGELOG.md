# pam

## 3.3.0

### Minor Changes

#### ✨ Features

- **pam:** 设备授权页展示本次登录请求并可以拒绝 ([376a952](https://github.com/qlover/brain-toolkit/commit/376a952822effd36d66274d0e70640539e754742)) ([#234](https://github.com/qlover/brain-toolkit/pull/234))

  核对请求时间、IP、设备、操作系统和 CLI。
  拒绝后终端停止等待。

#### 🐞 Bug Fixes

- **pam:** 按失败原因拆开 API 错误码 ([de4f946](https://github.com/qlover/brain-toolkit/commit/de4f9468d7c77395d49c7a55bebc299186507366)) ([#234](https://github.com/qlover/brain-toolkit/pull/234))

  未登录、无权限和业务拒绝不再共用「未授权」。
  返回的 id 对应下一步，只有请先登录才跳登录页。

- **pamenv:** 插件失败句带上 pamenv 前缀 ([5a81519](https://github.com/qlover/brain-toolkit/commit/5a81519dc03c6d737b3017b44b169c606165b6ee)) ([#234](https://github.com/qlover/brain-toolkit/pull/234))

  Next 与 Vite 失败只打一行，并标明来自 pamenv。
  应用不再把 debug 写死为开启。

- **pam:** 登录失败不再展示错误码和 requestId ([33d03b5](https://github.com/qlover/brain-toolkit/commit/33d03b5baea56fafc4e4467588b385006c4ec5a0)) ([#234](https://github.com/qlover/brain-toolkit/pull/234))

  红框只留一句说明。
  登录请求不再另外弹出带 requestId 的提示。

## 3.2.1

### Patch Changes

#### 🐞 Bug Fixes

- **pam:** 密码解密读取已解封的配置 ([8971337](https://github.com/qlover/brain-toolkit/commit/89713375d5f7298f609f7ea910e711ab885b770c))

  校验登录注入 ServerConfig 会新建一份未绑袋的配置，预览上加密密钥为空。

## 3.2.0

### Minor Changes

#### ✨ Features

- **pamenv:** 支持 PAMENV_ENABLED 强制关闭注入与解封 ([25d45e0](https://github.com/qlover/brain-toolkit/commit/25d45e06e7a65c7543d8726238ade50ff36c29e9)) ([#208](https://github.com/qlover/brain-toolkit/pull/208))

  设为 0/false/off/no 时插件不 OIDC、createPamenv 返回空袋，
  便于回填平台变量后用普通 build 恢复线上。

- **pamenv:** 预置默认 keepEnv，插件无需再抄平台键 ([7e7bea1](https://github.com/qlover/brain-toolkit/commit/7e7bea14e3c46b5f66928b6164423e5a50133adb)) ([#208](https://github.com/qlover/brain-toolkit/pull/208))

  DEFAULT_PAMENV_KEEP_ENV 覆盖 pamenv/Vercel/Node 引导键；
  options.keepEnv 仅追加。pam next.config 去掉冗长 keepEnv 列表。

- **pam:** 接入 createPamenv，惰性读密封密钥并收敛文档 SSG ([a424d3c](https://github.com/qlover/brain-toolkit/commit/a424d3c81590f1322980a8d8a9e6685f21be6c9d)) ([#203](https://github.com/qlover/brain-toolkit/pull/203))

  NextApiServer.run / createBootstrapServer / proxy 解封；密钥消费方构造期不 snapshot；
  APP_ENV 改 PAM_ENV；文档读 content/ 静态副本；删除无用的 deploy-dek 路由。

- **pam:** 新增 deploy-dek wrap/unwrap API ([6154b87](https://github.com/qlover/brain-toolkit/commit/6154b87def8ae3abcc1bcb75542f4db2db848c82)) ([#205](https://github.com/qlover/brain-toolkit/pull/205))

  供 Vercel 密封部署快照在构建时包装 DEK、运行时密封回传，可先合入 production。

- **pam:** 支持 Vercel OIDC 换短票与项目绑定 ([40a3359](https://github.com/qlover/brain-toolkit/commit/40a335925d82d3a92d326e9270680ef8685c8385)) ([#202](https://github.com/qlover/brain-toolkit/pull/202))

  扩展 provider=vercel，绑定 team/project；统一 PamCiOidcVerifierInterface（resourceKey）；
  站点可配 auth.oidc_vercel_audience；设置页可切换 GitHub/Vercel。

- **pam,pamenv:** resolve 密封传输与 CI 内存票底座 ([924557b](https://github.com/qlover/brain-toolkit/commit/924557b0497ddd5fae4e516f5d3239e199d72a18)) ([#201](https://github.com/qlover/brain-toolkit/pull/201))

  resolve 响应改为应用层信封，API/抓包不见明文；支持 PAMENV_TOKEN 内存票与 createCiToken；同步重构 cursor rules 中文 JSDoc 约定。

- **pam:** GitHub Actions OIDC 换短票并支持项目仓库绑定 ([89cebde](https://github.com/qlover/brain-toolkit/commit/89cebdeabc181cc331bd1f41e3c3eafca8739e10)) ([#201](https://github.com/qlover/brain-toolkit/pull/201))

  项目绑定 owner/repo 后签发 team_ci_runner 身份的 15m pam_cli；
  Actions 经 JWKS 校验 id_token 调用 /api/pam/cli/oidc/exchange。

#### 🐞 Bug Fixes

- **pam:** 前台隐藏 CI 与个人团队加人，后台展示 OIDC 绑定 ([f9850c3](https://github.com/qlover/brain-toolkit/commit/f9850c3d1a19d1440b5b7b492e485f8106769a8f)) ([#215](https://github.com/qlover/brain-toolkit/pull/215))

  CI 身份改由 bindings/ci_runner/metadata 判定；团队成员列表过滤 ci_runner；
  个人团队去掉成员管理入口；Admin 用户表标注 CI 及对应 OIDC 项目。

- **brain-oauth:** 静默 pamenv 动态 cwd 的 Turbopack NFT 告警 ([8b51b24](https://github.com/qlover/brain-toolkit/commit/8b51b24383863d947ac53df2a34e2480ba9f9dbf)) ([#212](https://github.com/qlover/brain-toolkit/pull/212))

  pamenv-next 对 process.cwd 加 turbopackIgnore 并固定 .pam；
  应用 next.config 按路径忽略 Dynamic filesystem / NFT list。

- **pam:** 恢复个人团队 CI Runner inject 例外 ([42fd733](https://github.com/qlover/brain-toolkit/commit/42fd7336ec134cbe6b0a08b749324ba30b00696d)) ([#211](https://github.com/qlover/brain-toolkit/pull/211))

  #203 误回退 #204：personal 团队上 CI 成员被判无效，OIDC 换票后 resolve 报 not_authorized。

- **pam:** SSG 构建期跳过 API locales 并加 fetch 超时 ([e99eb7b](https://github.com/qlover/brain-toolkit/commit/e99eb7b5f5d719efb1dfcf4bf1e924593730a0a1)) ([#209](https://github.com/qlover/brain-toolkit/pull/209))

  线上 SITE_URL 不可用时无超时 fetch 会拖死 getStaticProps（>60s）。
  构建期只用本包静态 JSON；运行时补拉 8s 超时后回落本地。

- **pam:** 恢复 deploy-dek 并跳过引导路由 createPamenv ([bc085a3](https://github.com/qlover/brain-toolkit/commit/bc085a3a2faf3efc71d0778c2d506d84e05c28b8)) ([#207](https://github.com/qlover/brain-toolkit/pull/207))

  runtime 解封快照会回调 oidc/exchange 与 deploy-dek/unwrap；
  这些接口再 createPamenv 会自锁超时。引导路由改读平台环境变量。

- **pam:** 对齐 deploy-dek 路由常量与 apiRoutes 生成名 ([33a0ed8](https://github.com/qlover/brain-toolkit/commit/33a0ed8e8630ca9b0e3bd53b10ba7700f5e65c0c)) ([#206](https://github.com/qlover/brain-toolkit/pull/206))

  引用 API*PAM_CLI_DEPLOY_DEK*\*；补充 apiRoutes 自动生成协作规则。

- **pam:** 个人团队允许 CI Runner 参与 inject ([47033bd](https://github.com/qlover/brain-toolkit/commit/47033bd5d157356105d67140cb4c964bf0c18a32)) ([#204](https://github.com/qlover/brain-toolkit/pull/204))

  个人团队原先把非主人成员一律判无效，OIDC CI 换票后 resolve 会 not_authorized。

#### ♻️ Refactors

- **pam:** OIDC 验签接口分发并加厚通用协作规范 ([7f04c41](https://github.com/qlover/brain-toolkit/commit/7f04c418ba16c81d29a59dc04e505e66df8c1aca)) ([#202](https://github.com/qlover/brain-toolkit/pull/202))

  统一 peekResourceKey/verify 与 Service 单路径换票；general/gitcommit
  对齐 fe-base 通用条文并固化多实现方法隔离。

## 3.1.0

### Minor Changes

#### ✨ Features

- **pam:** 集成 @pamenv/next 插件以实现环境变量注入 ([5fff511](https://github.com/qlover/brain-toolkit/commit/5fff5119e4fa6717b50825ae629b395a802d6108)) ([#197](https://github.com/qlover/brain-toolkit/pull/197))
  - 添加了 @pamenv/next 插件，以在 Next.js 应用程序中启用环境变量注入。
  - 已更新 next.config.ts 文件，采用 createPamenvPlugin 进行本地环境管理。
    修改了 package.json 文件，将 @pamenv/next 添加为依赖项。
    更新了 pnpm-lock.yaml 文件以反映新的依赖关系。

#### 🐞 Bug Fixes

- **pam:** compact 搜索每页返回精确 total ([080d180](https://github.com/qlover/brain-toolkit/commit/080d180ad6c15606b4216184377fcf384a41a5b8)) ([#199](https://github.com/qlover/brain-toolkit/pull/199))

  CLI view=compact 时不再跳过 count，避免第 2 页起 total 变成 offset+loaded 占位值。

- **pam,brain-oauth:** 修复语言切换后被 query/cookie 拉回 ([d85524e](https://github.com/qlover/brain-toolkit/commit/d85524ea8eee667669a5a079e19fddb1f0f3fbd8)) ([#196](https://github.com/qlover/brain-toolkit/pull/196))

  切换时写入 NEXT_LOCALE，并去掉冲突的 locale/ui_locales；
  pam middleware 仅在无路径语言前缀时才采用 query 语言偏好。

## 3.0.0

### Major Changes

#### ✨ Features

- **pamenv:** pamenv v2 首批实现（run / 敏感隔离 / 环境界面） ([60ed506](https://github.com/qlover/brain-toolkit/commit/60ed506ed7ec1054483f6ba312161b713b371c25)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - docs(pamenv): 新增 v2 设计文档（变量注入进程，.env 改为输出格式）

  (cherry picked from commit a763148ee98441502e98e2977831a710c4775570)
  - feat(pam): 新增变量注入接口、受保护环境与访问审计
  * 新增权限 pam_environments_inject 与 POST .../resolve，供 pamenv run
    在内存中获取变量（Cache-Control: no-store）
  * pam_environments_export 收紧为 team_admin / team_owner
  * 环境新增 is_protected：受保护环境的 resolve 还需导出权限
  * 新增 pam_env_access_logs，记录 resolve / export（不记录键值）
  * 网页端环境页：受保护开关与访问记录（仅导出权限可见）
  * SQL：000 与 001（第 8 节）同步

  (cherry picked from commit 491cbfafbdc4bfd85d9e7a6946789d3ef3ece025)
  - feat(pamenv): 新增 run 注入进程与 render 多格式输出
  * pamenv run 将变量注入子进程，不写磁盘
  * pamenv render 支持 dotenv / json / yaml / toml
  * 修复 login --url / --domain 被根命令吞掉
  - feat(pam): 敏感变量只经 run 注入进程，其它出口不再给出明文
  * export 接口不再解密，敏感值一律为空；resolve 是唯一会解密的接口
  * render 省略敏感变量，并在 stderr 列出键名
  * pull 敏感变量只写键名、值留空
  * push 已有敏感键本地为空时保留远端值；成功后清空本地文件与基线中的敏感值
  * 移除 changeset 文件（发布由 PR 自动完成）

  (cherry picked from commit ca2a3a581dd75f1aece3a6be5b8be2dd87360520)
  - perf(pamenv): run 单请求注入，服务端减少重复鉴权查询
  * 新增 POST /api/pam/:projectRef/resolve（按 slug/id + 环境名），
    run -e 不再先搜索项目；接口出错时回退原流程
  * CLI 启动不再请求 /api/locales/json，仅在格式化 API 错误时按需拉取
  * PamCliTokenService.verifyToken 请求内缓存，避免重复查 token 表
  * assertOrgPermission 请求内缓存并并行加载会话/项目/权限
  * resolve/export 与权限校验并行取环境；访问记录改用 after() 写入

  本地实测 run -e 由约 6-11s 降至约 1.8s。

  (cherry picked from commit 162792f056d55d38d5cf5fa5dd5d7e49544dfd7f)
  - feat(pamenv): 敏感变量用每个环境固定的随机占位符代替空值
  * 占位符 **PAM*SENSITIVE*<hex>** 由 PAM_ENV_SECRET_KEY 对环境 id
    做 HMAC 得出，每个环境不同且固定，无需新增数据库字段
  * export 返回占位符和 sensitivePlaceholder；pull/render 原样写出
    （旧服务端无占位符时 render 仍省略敏感变量）
  * 写回时本环境占位符等同空值（保留原值）；合并后残留的占位符一律
    拒绝，CLI push 推送前也会检查
  * push 成功后本地敏感值换回占位符；run 发现 .env\* 中注入的键写着
    占位符时额外提示

  (cherry picked from commit f1c60a805bccc9894fac173baf245f1ebe3ab054)
  - feat(pam): 升级环境管理界面
  * 横向环境标签、使用方式卡片、变量表格与导入预览
  * 设置（URL / 保护 / 删除）与访问记录筛选分页
  * 吸底未保存条、只读视图；修复切换 / 双请求 / 移动端布局

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** 环境变量拆表，并支持懒加载与增量保存 ([125f23f](https://github.com/qlover/brain-toolkit/commit/125f23fc9e4478f2505652a037bdaa9204c77067)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - feat(pam): 环境变量拆到 pam_env_variables 表
  * 新增 pam_env_variables（按 environment_id + key），读写走新表
  * 保留 pam_environments.variables JSONB 不 DROP，应用停止写入
  * 迁移脚本回填 JSONB → 行；RPC update_project_with_environments 同步写行并按行组装返回
  * API 仍返回 variables[]，CLI / Web 无感
  - fix(pam): RPC 停止写入 legacy variables JSONB

  环境变量只读写 pam_env_variables；旧列保留但不更新。
  - feat(pam): 环境列表懒加载变量并支持增量保存

  列表只返回元数据；选中环境再拉变量。Web 保存走 upsert/deleteIds，CLI 仍全量替换。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pamenv:** 本地身份隔离与 fail-closed 安全门禁 ([0608687](https://github.com/qlover/brain-toolkit/commit/06086878e46d15c3ffc9c4d0a229f98853d0065c)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))

  cwd 有 .pam 时强制本地凭证；同目录多项目 env 文件绑定；
  精确项目解析、权限 fail-closed、403 零落盘；服务端先鉴权再读库并双 redact。

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** search 支持 mine/writable，CLI/Web 过滤对齐 ([1d91f08](https://github.com/qlover/brain-toolkit/commit/1d91f08b5b5d0e2c491c5f16381a43dba3fe4938)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - feat(pam): search 支持 mine/writable 与 compact 视图

  服务端 filters.mine / filters.writable 在分页前过滤；
  view=compact 返回 CLI 精简字段，降低列表负载。
  - feat(pam): 首页筛选增加我拥有的与可编辑

  筛选面板对齐 CLI：filters.mine / filters.writable，登录可见。
  - feat(pamenv): projects 对齐 Web search 过滤与精简列表

  支持 category/visibility/sort/page、--mine/--writable（服务端 filters），
  默认 page-size 10 与 view=compact；文档列出全部参数。
  - fix(pamenv): pull 权限用例加 force 避免冲突提示超时

  本地与远端内容不一致时会卡在交互冲突；加 force 跳过提示以覆盖写权限校验。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pamenv:** 语言包静态优先、run 明文边界与 OS 绑定凭证 ([3330c83](https://github.com/qlover/brain-toolkit/commit/3330c83697cf64959ffbceb6ea7afee5e767e9ff)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))

  静态 JSON 覆盖库表旧文案；文档与 CLI/网页标明 run 明文边界；
  Bearer token 迁入 DPAPI/钥匙串/0600 vault，并支持旧 config 迁移。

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

#### 🐞 Bug Fixes

- **pam:** 受保护环境禁止成员改写，敏感标记改为提示+手动勾选 ([3b3f18b](https://github.com/qlover/brain-toolkit/commit/3b3f18b823224ea99f4a3fdf84d4f75aae654b23)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - fix(pam): 受保护环境禁止成员改写，密钥样式变量不再以明文保存

  成员不能再 push 或在网页上修改受保护环境。
  DATABASE_URL 一类键名在保存、fork 和 pull 时按敏感值处理。
  导出响应禁止缓存；Windows 上凭证文件收紧到当前用户。
  - refactor(pamenv): 取消按键名自动标敏感，改为提交时提示与手动勾选

  服务端与 CLI 不再因 DATABASE_URL 一类键名强制敏感。
  push 交互预勾疑似项；-y 只提示；网页保存前同样提示。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pamenv:** 修复 Linux CI 权限用例并补充 OIDC TODO ([34222ff](https://github.com/qlover/brain-toolkit/commit/34222ff90ef38c611bcb9c609dd932e2143edc12)) ([#185](https://github.com/qlover/brain-toolkit/pull/185))
  - fix(pamenv): 修复 Linux CI 权限用例并补充 OIDC TODO

  旧 config/fixture 过宽权限导致 vault 迁移与 push 写入失败；契约测试改用 0600 fixture。
  pamenv-v2 文档补充 CI OIDC 待办切片。
  - chore(pam): 移除多余的 generateLocales.mjs

  语言包仍由 next.config 中的 generateLocales.ts 在启动/构建时生成。

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

## 2.15.0

### Minor Changes

#### ✨ Features

- **pam:** 列表模式点项目名跳转详情页，点行其他位置仍打开抽屉 ([438d6a2](https://github.com/qlover/brain-toolkit/commit/438d6a2e3b4cb03c19899b52352100bc06727203)) ([#180](https://github.com/qlover/brain-toolkit/pull/180))

  项目名改为指向 /projects/[id] 的链接并置于整行覆盖链接之上；
  点行的其他位置照旧打开抽屉（手机为展开卡片）。

- **pam:** 列表详情抽屉在大屏下加宽 ([32cdeb2](https://github.com/qlover/brain-toolkit/commit/32cdeb20140befe9c639ccbdfa51f95b88fed349)) ([#180](https://github.com/qlover/brain-toolkit/pull/180))
  - 抽屉宽度按断点递增：默认 480px，lg 640px，xl 720px，2xl 832px
  - 固定到右侧的详情列在 2xl 下由 26rem 加宽到 32rem
  - 面板模式封面限高 max-h-80，避免抽屉变宽后封面过高

- **pam:** 项目列表展示 Markdown 描述摘要与快速入口 ([b9c5ff7](https://github.com/qlover/brain-toolkit/commit/b9c5ff78a25977b92ef8431da56cb5f47fe27702)) ([#178](https://github.com/qlover/brain-toolkit/pull/178))
  - 描述取第一段正文作为摘要，[标题](地址) 链接按域名识别类型
  - 卡片：无截图时显示占位封面，环境与链接合并为「快速入口」
  - 列表：按屏宽分级显示入口与元信息，点行进入详情
  - 快速访问：桌面下拉菜单、移动端底部面板

- **pam:** 列表模式点行在页内查看项目详情 ([fe6533b](https://github.com/qlover/brain-toolkit/commit/fe6533b5738e16114e1c65f0f1ab5e9c924ac690)) ([#178](https://github.com/qlover/brain-toolkit/pull/178))
  - ≥768px 右侧抽屉：封面、快速入口、Markdown 说明、项目信息，
    ↑ ↓ 切换项目、Esc 关闭；≥1280px 可钉成列表右侧分栏（记住偏好）
  - 手机 iOS 风格展开卡片：行原地放大、关闭缩回原行，
    支持下拉关闭与系统返回手势
  - 详情内容抽成 PAMProjectDetailBody，Markdown 渲染器按需加载
  - Ctrl / Cmd 等修饰键点击仍直接打开详情页

- **pam:** 详情页新增概览 tab，新建与基本信息共用描述编辑器 ([5e76007](https://github.com/qlover/brain-toolkit/commit/5e760076538aef73907afebc568b38fb25ed3378)) ([#178](https://github.com/qlover/brain-toolkit/pull/178))
  - /projects/[id] 不再跳转基本信息，改为概览：Markdown 说明、
    封面与快速入口、项目信息；加载时显示同布局骨架
  - tab 顺序为 概览 | 基本信息 | 环境变量；列表、卡片、首页、团队页等
    查看入口统一进入概览，旧 UUID 链接保持当前 tab
  - 新增 PAMDescEditor：编辑/预览切换、字数统计、全屏分栏编辑，
    用于新建弹窗与基本信息
  - 拆分详情内容组件供抽屉、移动端卡片和概览复用，Markdown 懒加载

- **pam:** 登录页不再显示未开启的登录方式 ([58a4038](https://github.com/qlover/brain-toolkit/commit/58a40388d21810e4181f5ad80b36c9df7eb146f3)) ([#177](https://github.com/qlover/brain-toolkit/pull/177))

  Brain SSO、Brain PKCE、Google 未在站点设置开启时不渲染按钮；
  手机登录未开启时隐藏邮箱 / 手机 Tab。删除不再使用的
  「暂未开通」提示文案。

- **pam:** 个人中心显示已关联的 Brain / GitHub / Google 登录 ([f9d7603](https://github.com/qlover/brain-toolkit/commit/f9d76030207c155584751fb705306de42629f1fb)) ([#177](https://github.com/qlover/brain-toolkit/pull/177))

  新增 GET /api/user/linked-logins：Brain 关联取自 pam_user_identities，
  GitHub / Google 取自 Supabase Auth identities；个人中心资料卡片下方
  列出已关联方式、账号名与最近登录时间。

- **pam:** 个人中心的 Brain 关联显示环境与账号名 ([c8fa259](https://github.com/qlover/brain-toolkit/commit/c8fa259c9742a6b894958de95dbd11a808e3a19e)) ([#177](https://github.com/qlover/brain-toolkit/pull/177))
  - pam_user_identities 新增通用 identity_data jsonb，保存各 provider
    最近一次登录的快照；Brain 存 {env, account}
  - 个人中心显示为「Brain · production」，并展示 Brain 账号名
  - 需先执行 001-pam-upgrade.sql 第 5 节再部署

#### 🐞 Bug Fixes

- **pam:** 个人团队只对本人生效，修复协作者可编辑他人全部项目 ([871eb68](https://github.com/qlover/brain-toolkit/commit/871eb68ddc8f243a449a22f50e2f0a23cda45fb6)) ([#181](https://github.com/qlover/brain-toolkit/pull/181))

  早期回填把项目协作者复制进了 owner 的个人团队，权限改为按团队
  计算后，被邀请过任一项目的用户即可编辑、导出该 owner 的全部项目。
  - 读取团队成员身份时忽略他人的 personal-\* 团队（详情、列表、分类、
    团队页统一生效）
  - 个人团队禁止添加成员和修改成员角色
  - 移除全量 schema 中把协作者写入个人团队的回填
  - 001 升级脚本清理个人团队中的非 owner 成员

- **pam:** 只读用户隐藏 General 标签并拦截直达链接 ([3faa6c3](https://github.com/qlover/brain-toolkit/commit/3faa6c32e1d40a6cfe5ca8e9a9f52fdb23969779)) ([#181](https://github.com/qlover/brain-toolkit/pull/181))

  无编辑权限时不再显示 General 标签，直接访问 general 或无权访问的
  environments 均重定向到概览页。

- **pam:** 项目搜索函数与旧搜索兜底同样忽略他人个人团队 ([c845890](https://github.com/qlover/brain-toolkit/commit/c845890e37138b5b1d6e0c181058b44a978ab39f)) ([#181](https://github.com/qlover/brain-toolkit/pull/181))
  - pam_search_projects 的成员判断关联 pam_role_teams，他人的
    personal-\* 团队不再授予私有项目可见性
  - 001 升级脚本新增第 7 节，重建 pam_search_projects
  - PAMProjectRepo 旧搜索兜底读取成员身份时同样过滤

- **pam:** 列表行覆盖层改为按钮，悬停不再显示详情页链接 ([bd6baae](https://github.com/qlover/brain-toolkit/commit/bd6baae8600e10c038e4e4f36a1348a67eb45874)) ([#180](https://github.com/qlover/brain-toolkit/pull/180))

  有抽屉时整行是打开抽屉的按钮而非 <a>，避免悬停显示地址却打开抽屉；
  跳转详情页只由项目名链接负责。

- **pam:** 更新 Brain 登录按钮提示文案，去掉仅本地可用的说明 ([551f3b1](https://github.com/qlover/brain-toolkit/commit/551f3b10703c9a16f0dd922149a54ab4ec97ecb4)) ([#177](https://github.com/qlover/brain-toolkit/pull/177))

- **pam:** 修复后台退出登录后页面不跳转 ([1a0f8f5](https://github.com/qlover/brain-toolkit/commit/1a0f8f578a967d4c8accc502026ec611c0a3b76a)) ([#176](https://github.com/qlover/brain-toolkit/pull/176))

  后台外壳未挂载 AppBridgePages，RouterService 的跳转桥为空，
  退出后 gotoLogin 无效果。在 AdminPagesAppShell 中挂载，
  后台内所有 routerService 跳转随之生效。

#### 📝 Documentation

- **pam:** 新增项目列表与详情页原型 ([bc5f00d](https://github.com/qlover/brain-toolkit/commit/bc5f00dfd9ad135433a96da5fbb6203453f9e160)) ([#178](https://github.com/qlover/brain-toolkit/pull/178))
  - projects：卡片占位封面、快速入口合并一行、列表按屏宽分级显示
  - general：方案 B（概览 tab）为确认方案，方案 A 保留对比

- **pam:** 原型增加列表查看详情的多种交互方案 ([b5db174](https://github.com/qlover/brain-toolkit/commit/b5db1748d46a11865ff3457d309e85a295896c02)) ([#178](https://github.com/qlover/brain-toolkit/pull/178))
  - A 抽屉（≥1280px 可钉成分栏）、B 行内展开、C 详细列表、D 预览弹窗
  - E iOS 风格展开卡片：行原地放大成卡片，关闭缩回；手机四周留间隙、可下拉关闭
  - 手机端统一底部面板（E 除外）

#### ♻️ Refactors

- **pam:** 移动端展开卡片改用 element-sizer 的 useElementZoom ([7993e7a](https://github.com/qlover/brain-toolkit/commit/7993e7abf589f200d19df1e9bc30c8567681a27c)) ([#179](https://github.com/qlover/brain-toolkit/pull/179))

  删除 PAM 内手写的展开动画，改为依赖 @brain-toolkit/element-sizer；
  新增依赖并加入 transpilePackages。

## 2.14.0

### Minor Changes

#### 🐞 Bug Fixes

- **pam:** 对接最新 brain-oauth userinfo，登录后撤销 refresh token ([934b286](https://github.com/qlover/brain-toolkit/commit/934b286b25f3dcf67bff95bc0e9bb573b88ed511)) ([#172](https://github.com/qlover/brain-toolkit/pull/172))
  - 读取 name / phone_number：新账号写入显示名和手机号，已有账号只补空缺；
    手机号已被其他 PAM 账号占用时跳过（pam_users.phone 唯一）
  - 无邮箱的 Brain 账号不再把 @brain.oauth 占位邮箱写入 pam_users，
    toBusinessEmail 同时过滤该占位后缀
  - 登录拿到 userinfo 后撤销 Brain refresh token，避免残留 90 天有效 token
  - userinfo 失败时透传 error_description；site_url 去掉末尾斜杠
  - 删除未使用的 BRAIN*OAUTH*\* 环境变量（配置只从站点设置读取）
  - 手机号 E.164 规范化移入 pamUserIdentity，Brain 登录与短信登录共用

- **pam:** 对接最新 brain-oauth userinfo，登录后撤销 refresh token ([934b286](https://github.com/qlover/brain-toolkit/commit/934b286b25f3dcf67bff95bc0e9bb573b88ed511)) ([#172](https://github.com/qlover/brain-toolkit/pull/172))
  - 读取 name / phone_number：新账号写入显示名和手机号，已有账号只补空缺；
    手机号已被其他 PAM 账号占用时跳过（pam_users.phone 唯一）
  - 无邮箱的 Brain 账号不再把 @brain.oauth 占位邮箱写入 pam_users，
    toBusinessEmail 同时过滤该占位后缀
  - 登录拿到 userinfo 后撤销 Brain refresh token，避免残留 90 天有效 token
  - userinfo 失败时透传 error_description；site_url 去掉末尾斜杠
  - 删除未使用的 BRAIN*OAUTH*\* 环境变量（配置只从站点设置读取）
  - 手机号 E.164 规范化移入 pamUserIdentity，Brain 登录与短信登录共用

#### 📝 Documentation

- **pam:** 按现有功能重写中英文 README ([4a737b2](https://github.com/qlover/brain-toolkit/commit/4a737b24936aa61aed62b7689a0191f8688a67d5)) ([#173](https://github.com/qlover/brain-toolkit/pull/173))

  旧 README 仍描述早期 oauth-wrapper 示例（端口 3102、BrainUserAdapter
  等已不存在）。改为介绍项目与环境、团队权限、pamenv、登录方式、
  OAuth 授权服务与管理后台，补充快速开始、站点设置与 Brain OAuth 登录。

## 2.13.0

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

- **pam:** 新增更新日志页，渲染 CHANGELOG.md ([95543bc](https://github.com/qlover/brain-toolkit/commit/95543bc0c53e2af51d33f3be3440fe5264a30f97)) ([#168](https://github.com/qlover/brain-toolkit/pull/168))
  - 新增 /changelog，构建时读取 CHANGELOG.md 按版本拆分，最近 3 个版本默认展开
  - 首页与登录页的版本号链接到更新日志页
  - CLI 文档页的 Markdown 样式抽为 docsMarkdownComponents 复用

- **pam:** 补全 About 页面内容 ([4fb07ec](https://github.com/qlover/brain-toolkit/commit/4fb07ecc126d50fb55adea7971dad86976b94a77)) ([#168](https://github.com/qlover/brain-toolkit/pull/168))
  - 项目简介、核心能力、当前版本与 GitHub 入口
  - 最近更新：构建时从 CHANGELOG.md 摘取最近 3 个版本的新功能与修复

- **pam:** 新增独立邮件服务，支持邮件找回密码与改密通知 ([215b300](https://github.com/qlover/brain-toolkit/commit/215b30067d0aa382389691c5ea0bd1351222f0dc)) ([#167](https://github.com/qlover/brain-toolkit/pull/167))

  邮件服务独立于 Supabase Auth 邮件，面向接口实现：
  - MailProviderInterface + ResendMailProvider / MemoryMailProvider，
    由站点设置 mail.provider（disabled | memory | resend）切换
  - MailService 负责发件人配置、模板渲染（zh/en）与 pam_mail_logs 审计
  - 后台：站点设置新增「邮件服务」分组与测试邮件按钮、邮件记录页；
    新增权限 admin_mail_logs_read / admin_mail_test

  忘记密码（链接方式）：
  - /auth/forgot-password 与 /auth/reset-password 页面，登录页按开关展示入口
  - 令牌仅存 SHA-256，30 分钟有效、单次使用；接口响应不暴露邮箱是否存在，
    按 IP 与邮箱限流
  - 重置成功后撤销所有会话：pam_users.sessions_revoked_at 作废旧
    pam_session，吊销 CLI Token、OAuth refresh token 与 Supabase 会话

  修改 / 重置密码成功后按开关发送安全通知邮件，发送失败不影响结果。

  已有库需执行 makes/sql/patch-mail-service.sql。

- **pam:** 忘记密码页预填登录页已输入的邮箱 ([fb29bff](https://github.com/qlover/brain-toolkit/commit/fb29bff5c538d9984e929e27ceb5e02be92a626a)) ([#167](https://github.com/qlover/brain-toolkit/pull/167))

  登录页跳转忘记密码时通过 ?email= 带上邮箱，忘记密码表单读取后预填。

- **pam:** 后台邮件记录菜单增加图标 ([536a4a8](https://github.com/qlover/brain-toolkit/commit/536a4a8661f438996738a93fc6d037ea89f9d43f)) ([#167](https://github.com/qlover/brain-toolkit/pull/167))

- **pam:** 后台权限菜单改用独立图标 ([77bcb95](https://github.com/qlover/brain-toolkit/commit/77bcb95b00449cc61aa018695659271618aa3f71)) ([#167](https://github.com/qlover/brain-toolkit/pull/167))

- **pam:** 头部新增 GitHub 仓库入口 ([906d644](https://github.com/qlover/brain-toolkit/commit/906d64474bc5938fee26b90365803f2a61b28ff1)) ([#167](https://github.com/qlover/brain-toolkit/pull/167))

  仓库地址取自 package.json 的 repository.url，点击在新标签页打开。

## 2.12.0

### Minor Changes

#### ✨ Features

- **pam:** 个人中心支持修改密码 ([829e8f7](https://github.com/qlover/brain-toolkit/commit/829e8f77962f60fddebc8972ee22fa38ebdf44d2)) ([#164](https://github.com/qlover/brain-toolkit/pull/164))
  - 新增 POST /api/user/password：校验当前密码后通过 Supabase 管理接口设置新密码，当前登录保持不变
  - 密码前端加密传输，服务端解密并校验 6-50 位、无空格、不得与当前密码相同
  - 抽出 resolveSupabaseLoginPassword，登录与改密共用 SUPABASE_LOGIN_PASSWORD_MD5 规则
  - 个人中心新增修改密码卡片（已绑定邮箱时显示），输入时实时校验

- **pam:** 信任此应用按设备持久化并自动跳过授权页 ([aaa9ed6](https://github.com/qlover/brain-toolkit/commit/aaa9ed6a23158273d3ea3c1e510b423f2e3a7a32)) ([#163](https://github.com/qlover/brain-toolkit/pull/163))
  - 新增 pam_oauth_consent_grants（用户 + 应用 + 设备，90 天过期）及 patch
  - 同意并勾选信任时写入 httpOnly 设备 cookie 与信任记录
  - 授权页命中有效信任且 scope 被覆盖时直接签发 code 跳回应用
  - 写入/更新信任失败只记日志，不阻断授权

#### 🐞 Bug Fixes

- **pam:** 修复授权页手机端按钮遮挡并展示当前授权账号 ([8629ed1](https://github.com/qlover/brain-toolkit/commit/8629ed16d4bc6a945964de8cb21631e627e221a6)) ([#163](https://github.com/qlover/brain-toolkit/pull/163))
  - 手机端按钮纵向铺满且同意在上，去掉列布局下的 flex-1
  - 卡片顶部显示当前授权账号，支持切换账号后回到本次授权
  - 信任文案改为按设备、90 天有效

#### 📝 Documentation

- **pamenv:** 重构 README，PAM CLI 文档页直接渲染 README ([04261a7](https://github.com/qlover/brain-toolkit/commit/04261a7931e373569f92d3f1c6a6b1a5b30ef5e3)) ([#165](https://github.com/qlover/brain-toolkit/pull/165))
  - README / README_EN 按使用场景重写：快速开始、命令一览、全局参数、环境与文件、init / fork / pull / push / remove、配置与语言、权限
  - 去掉本地状态文件路径、文件权限、token 实现、文案生成流程、monorepo 构建等与使用无关的内容
  - /docs/cli 页面改为构建时读取 pamenv README（zh → README.md，其余 → README_EN.md），用 react-markdown + remark-gfm 渲染，文档只维护一份

## 2.11.0

### Minor Changes

#### ✨ Features

- **pam:** MemoryKvCacheService 支持列出与计数 ([3128e0c](https://github.com/qlover/brain-toolkit/commit/3128e0c0d938304c31f66b5dd8e05e8a78be0063)) ([#161](https://github.com/qlover/brain-toolkit/pull/161))

  供后台巡检进程内缓存；过期 key 在列举时清理。

- **pam:** 后台增加 Memory KV 管理，仅管理员可见 ([cb92340](https://github.com/qlover/brain-toolkit/commit/cb9234024fd0ffcfa003b4834c4bab45c4a41c1d)) ([#161](https://github.com/qlover/brain-toolkit/pull/161))

  侧栏与 API 走 admin_memory_kv_read/write；支持筛选、删除与清空。已有库需执行 patch-admin-memory-kv.sql。

- **pam:** 站点 CORS 规则编辑与 ApiCorsPlugin ([942dce0](https://github.com/qlover/brain-toolkit/commit/942dce04e31ff80fcc97e18a5b39434b4aea6df1)) ([#157](https://github.com/qlover/brain-toolkit/pull/157))

  支持 api.cors_rules 站点配置；OAuth/logout 改走 ApiCorsPlugin，
  OPTIONS 可走 MemoryKv 缓存；next-kit 升至 1.5.0。

- **pam:** 项目卡片封面图可跳转详情 ([a691f9f](https://github.com/qlover/brain-toolkit/commit/a691f9f8ac41b1ba32764885f7d9cdf7c9c266e8)) ([#157](https://github.com/qlover/brain-toolkit/pull/157))

  封面优先走 primaryUrl，否则落到项目详情页。

#### 🐞 Bug Fixes

- **pam:** 禁止在 admin client 上 refreshSession ([581a3e5](https://github.com/qlover/brain-toolkit/commit/581a3e5e6783b4095aedf8ce5d3f93f847d5545b)) ([#159](https://github.com/qlover/brain-toolkit/pull/159))

  缓存的 service_role client 若被 refreshSession 写入用户 JWT，
  随后 PostgREST 会按用户身份走 RLS（pam_roles 读成空）。
  改用 ephemeral anon client 做会话刷新，并加固角色 map 缓存。

- **pam,pamenv:** device 登录页 i18n 与 verification URI locale ([2220913](https://github.com/qlover/brain-toolkit/commit/2220913bfe20a4899fcc61fd51c378976183c9b6)) ([#157](https://github.com/qlover/brain-toolkit/pull/157))

  设备授权页接入 PageI18n；createDeviceCode 带 locale，verification_uri 加语言前缀。

- **pam:** CORS 规则编辑铺满宽度 ([12c1211](https://github.com/qlover/brain-toolkit/commit/12c1211e0ce68c5c6fe610a25dd33d0a007a4c84)) ([#157](https://github.com/qlover/brain-toolkit/pull/157))

  规则编辑不再锁在窄列；「添加规则」移到卡片底栏、紧挨保存按钮。

#### ♻️ Refactors

- **pam:** 合并 SQL 为 000 全量脚本并统一 pam\_ 表前缀 ([04b5b58](https://github.com/qlover/brain-toolkit/commit/04b5b58ddf978c9485041a0502f08c5b2e736133)) ([#159](https://github.com/qlover/brain-toolkit/pull/159))
  - 001–023 合并为 000-pam-full-schema.sql（dev 可重复执行）
  - 审计/OAuth/CLI：pam*request_logs、pam_oauth*\*、pam_cli_tokens
  - 代码经 PamTables 引用表名；README / .env.template 同步

#### 🚀 Performance

- **pam:** 加速 OAuth 机器端点 ([7511da3](https://github.com/qlover/brain-toolkit/commit/7511da3c99f7a607b37774ae23a86e6098cdb37b)) ([#157](https://github.com/qlover/brain-toolkit/pull/157))

  Auth refresh/getUser 走缓存 admin client，避免每请求 TLS 重握手；OPTIONS CORS 未命中缓存时回退 env，不再建 IOC；userinfo 先读档案，无字段变化则跳过 UPDATE。

## 2.10.1

### Patch Changes

#### ♻️ Refactors

- **pam:** 面板按 failed 状态展示错误，对齐新 runAsyncStore ([6092407](https://github.com/qlover/brain-toolkit/commit/609240752fe117c8d99eedfe9b5fcf73b1475a95)) ([#155](https://github.com/qlover/brain-toolkit/pull/155))

  用 store.isSuccess() 判断后续逻辑；渲染层 status === 'failed' 映射 i18n；更新 async-store 文档。

## 2.10.0

### Minor Changes

#### ✨ Features

- **pam:** locales/json 支持 namespaces，并加速词典加载 ([b7e6fbb](https://github.com/qlover/brain-toolkit/commit/b7e6fbb046b5cfda44156ddd144346df764ef798)) ([#151](https://github.com/qlover/brain-toolkit/pull/151))

  loadMessages 以静态 JSON 为底合并 API；DB 覆盖改为精简列查询并用 MemoryKvCacheService 缓存。

- **pam:** 新增 Locales CMS 后台管理 ([6331240](https://github.com/qlover/brain-toolkit/commit/6331240a39a60964c4492c16e9fe48de370ac1b7)) ([#149](https://github.com/qlover/brain-toolkit/pull/149))

  落地 pam_locales 表与 admin_locales 权限；实现仓储与单语 CRUD/导入；
  开启 useApiLocales（静态底稿+DB 覆盖）；命名空间改为精确下拉筛选。

#### 🐞 Bug Fixes

- **react-kit:** useStore 改 ReadableStore，并迁出 next-kit 引用 ([8e100de](https://github.com/qlover/brain-toolkit/commit/8e100de477dffe97335d2e04e0a666ecb3f028a8)) ([#153](https://github.com/qlover/brain-toolkit/pull/153))

  避免与 pam 双份 corekit-bridge 类型冲突；corekit 相关改为 peer。
  pam / brain-oauth 的 useStore 统一从 @brain-toolkit/react-kit 导入。

- **pam:** locales 语言判断改用 i18nConfig.supportedLngs ([f14fc10](https://github.com/qlover/brain-toolkit/commit/f14fc10cbe128f3587869bbb40c07082a8db0f0f)) ([#151](https://github.com/qlover/brain-toolkit/pull/151))

  去掉 en/zh 硬编码，统一以 supportedLngs 校验与拼装查询列。

#### ♻️ Refactors

- **react-kit:** 迁入 useAsyncStore 并用 next-kit 风格重写 useStore ([116fdad](https://github.com/qlover/brain-toolkit/commit/116fdad53533f6d9924cf05147be3a74c8fba0d1)) ([#153](https://github.com/qlover/brain-toolkit/pull/153))

  将 pam 面板本地 hook 提升到 @brain-toolkit/react-kit；useStore 改为
  useSyncExternalStore + StoreInterface；pam 改为 workspace 依赖并 transpile。

- **pam:** 引入 useAsyncStore 约定并迁移 Admin/Teams 面板 ([715bee3](https://github.com/qlover/brain-toolkit/commit/715bee3ce2ddbd28cb5d45efc8a21fcfd739c574)) ([#152](https://github.com/qlover/brain-toolkit/pull/152))

  新增 [state, store] / usePendingAsyncStore / runAsyncStore；Admin
  面板与 Teams、项目详情改用 AsyncStore 生命周期，去掉手写 loading/error。

  lint:fix 后稳定 list.result ?? [] 的 useMemo 依赖。

- **pam:** PostgREST 统一 throwOnError，并由 handler 收口错误 ([09c463c](https://github.com/qlover/brain-toolkit/commit/09c463c8955b82b37ac819e208f6d66e24ab122b)) ([#150](https://github.com/qlover/brain-toolkit/pull/150))

  默认用 .throwOnError()；Auth/可恢复路径仍 throwIfError。
  NextApiHandler 将原生错误映射为 api:server\_\_error，生产环境剥离诊断 data。

- **pam:** 统一改回 throwIfError，避免与 Auth 双写法 ([c3f840e](https://github.com/qlover/brain-toolkit/commit/c3f840ef01294142a90d8cedae5f9221f3661248)) ([#150](https://github.com/qlover/brain-toolkit/pull/150))

  PostgREST 与 Auth 均 await 后 throwIfError；保留 handler 对原生错误的兜底与生产剥离诊断 data。

## 2.9.0

### Minor Changes

#### ✨ Features

- **pam:** 团队管理 UI 与项目仅拥有者转让/删除 ([70eb90e](https://github.com/qlover/brain-toolkit/commit/70eb90e0a1c9b79b21f428991195130ab5b04030)) ([#145](https://github.com/qlover/brain-toolkit/pull/145))

  团队列表/详情、挂载解散；下线写作者；is_owner 按 owner_id。
  基于已重建的 polish 分支，避免 squash 后 add/add 冲突。

- **pam:** 角色权限核心（permission_key 与后台角色） ([ecf96f2](https://github.com/qlover/brain-toolkit/commit/ecf96f245ab5c5ea2484478e966add67f2187240)) ([#143](https://github.com/qlover/brain-toolkit/pull/143))

  含 session、RequirePermissionPlugin、角色 SQL 种子与后台角色/权限目录。

- **pam:** 持久化语言偏好并支持 OAuth ui_locales ([fcc2488](https://github.com/qlover/brain-toolkit/commit/fcc2488a6cfebe3b0bbd00ecf38857323df84d74)) ([#140](https://github.com/qlover/brain-toolkit/pull/140))

  NEXT_LOCALE 一年有效；authorize 识别 ui_locales/locale 并落到 /{locale}；匹配 supportedLngs。

- **pam:** 接入 next-kit 1.4，Session 邮箱可空并带 name/phone ([f728dd6](https://github.com/qlover/brain-toolkit/commit/f728dd660005fe6dac33c3a614683fd1cc7c0f47)) ([#139](https://github.com/qlover/brain-toolkit/pull/139))

  升级 next-kit/oauth-wrapper；业务邮箱进 session，占位邮箱仅用于 mint 修复。

#### 🐞 Bug Fixes

- **pam:** 搜索按团队成员可见，修复 pamenv 解析私有项目 ([9a9b437](https://github.com/qlover/brain-toolkit/commit/9a9b437ef2ff391c354fe5d05431d1416660d579)) ([#147](https://github.com/qlover/brain-toolkit/pull/147))

  新增 022 重写 pam_search_projects；legacy search 同步 team_id；CLI 文档对齐。

- **pam:** Admin SPA 壳、Loading 与鉴权热路径打磨 ([ce33db2](https://github.com/qlover/brain-toolkit/commit/ce33db29c9d83eaea646c8268ae6cd1278548064)) ([#145](https://github.com/qlover/brain-toolkit/pull/145))

  含 MemoryKv 缓存、AdminPagesAppShell，以及禁改自己系统角色。
  基于已合入的角色核心（squash）重建，避免 add/add 冲突。

- **pam:** PamTeamMembersRepo join 断言经 unknown 转换 ([cbd10e2](https://github.com/qlover/brain-toolkit/commit/cbd10e2cd5ca1f392cea9605c0aaff9cf00a3cb4)) ([#145](https://github.com/qlover/brain-toolkit/pull/145))

  重建 teams 时误用了未含该修复的快照，现补回。

- **pam:** 补齐 teams adminTitle，SettingsCard children 可选 ([1e5b0fc](https://github.com/qlover/brain-toolkit/commit/1e5b0fc326be02bc2b709e578b8373e5f11464e5)) ([#145](https://github.com/qlover/brain-toolkit/pull/145))

  AppRoutePage 需要 adminTitle；拥有者提示卡可不传 children。

- **pam:** Admin SPA 壳、Loading 与鉴权热路径打磨 ([ce33db2](https://github.com/qlover/brain-toolkit/commit/ce33db29c9d83eaea646c8268ae6cd1278548064)) ([#144](https://github.com/qlover/brain-toolkit/pull/144))

  含 MemoryKv 缓存、AdminPagesAppShell，以及禁改自己系统角色。
  基于已合入的角色核心（squash）重建，避免 add/add 冲突。

- **pam:** PamTeamMembersRepo join 断言经 unknown 转换 ([2661597](https://github.com/qlover/brain-toolkit/commit/2661597221b947adbdb3949b1cb728e49358aa39)) ([#143](https://github.com/qlover/brain-toolkit/pull/143))

  Supabase 嵌套 select 将 pam_roles 推成数组类型，直接断言会报 TS 错。

- **pam:** OAuth userinfo 用 display_name，不再返回手机占位邮箱 ([1bf6f47](https://github.com/qlover/brain-toolkit/commit/1bf6f478ccbf1f54059a9f08d54ac8ab008572f1)) ([#138](https://github.com/qlover/brain-toolkit/pull/138))

  从 pam_users 组装出站 claims：name 优先 display_name，email 仅业务邮箱，可选 phone_number。

## 2.8.0

### Minor Changes

#### ✨ Features

- **pam:** 个人中心支持修改 display_name ([4ad6c5b](https://github.com/qlover/brain-toolkit/commit/4ad6c5b01763da33129fc7095f3fc9edb5d3f20e)) ([#136](https://github.com/qlover/brain-toolkit/pull/136))

  新增 POST /api/user/display-name；前端即时校验（字母/数字/下划线），
  成功后直接回写 session store，无需再拉 session。

- **pam:** 邮箱可空并以 display_name 作为手机账号展示身份 ([26080cc](https://github.com/qlover/brain-toolkit/commit/26080cc3f19dcfc76735c18aa1705a69865e25d6)) ([#135](https://github.com/qlover/brain-toolkit/pull/135))

  手机登录不再写入 @phone.pam.local 到 pam_users；session 返回业务邮箱/手机/展示名。

- **pam:** 支持绑定邮箱与已有邮箱账号合并 ([2bb7aea](https://github.com/qlover/brain-toolkit/commit/2bb7aeaa6a82d197db987d361fc3735311d49d0e)) ([#135](https://github.com/qlover/brain-toolkit/pull/135))

  新增 bind-email send/verify API；新邮箱挂当前账号，已有邮箱验证后合并资源并迁移手机号。

- **pam:** 新增个人中心页并以 display_name 优先展示身份 ([5d8e24c](https://github.com/qlover/brain-toolkit/commit/5d8e24c71ce461a5e35622406d46e7cb11ab6390)) ([#135](https://github.com/qlover/brain-toolkit/pull/135))

  用户菜单进入 /account 绑定邮箱；Auth/Admin/协作者/转让选人统一展示规则；手机登录默认 +86；弹层 portal 到 body。

- **pam:** 新增项目协作者表与访问角色契约 ([0b620ae](https://github.com/qlover/brain-toolkit/commit/0b620aecff456343d8f74c7cc37d930dea6a690b)) ([#132](https://github.com/qlover/brain-toolkit/pull/132))

- **pam:** 以角色权限改造项目访问并实现协作者 API ([d5f2e67](https://github.com/qlover/brain-toolkit/commit/d5f2e67d3f1d0d8e275bd9bec4fe63adf98de1c1)) ([#132](https://github.com/qlover/brain-toolkit/pull/132))

- **pam:** 项目详情支持协作成员管理 UI ([ce67f64](https://github.com/qlover/brain-toolkit/commit/ce67f64f6235c9833ae2dd1119bbd5e278c0b0a9)) ([#132](https://github.com/qlover/brain-toolkit/pull/132))

- **pam:** 新增 pam_phone_otps 表与手机验证码站点配置 ([87e1024](https://github.com/qlover/brain-toolkit/commit/87e102406d554c3c9f7799617a4c33a39ff0fe33)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

- **pam:** 定义手机 OTP schema 与通道配置契约 ([e0e68ed](https://github.com/qlover/brain-toolkit/commit/e0e68ed5d9216d87755123ee6c0c15ca75b54318)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

- **pam:** 实现 memory 手机验证码发送校验并接入登录 ([3a9fa47](https://github.com/qlover/brain-toolkit/commit/3a9fa47563d2a477ed6d3d771faa7b4cfb445e6f)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

- **pam:** 新增管理端验证码监控页与 API ([ba5810d](https://github.com/qlover/brain-toolkit/commit/ba5810de88b095679c3f48d5d87b0842cdd31a61)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

- **pam:** 优化手机登录表单并支持 OTP 通道设置 ([8adfeea](https://github.com/qlover/brain-toolkit/commit/8adfeea0f2d1da5fd57befbcc816f20b131741d3)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

- **pam:** 实现阿里云短信 OTP 并从站点设置读取配置 ([787a01a](https://github.com/qlover/brain-toolkit/commit/787a01a53cfd84498a32fc92319fe199eebc42fa)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

  DysmsAPI SendSms（RPC 签名）；Admin「阿里云短信」分组配置密钥/签名/模板，无 ALIYUN*SMS*\* 环境变量。

- **pam:** public-config 暴露 OTP 通道并提示 memory 模式找管理员拿码 ([6d37e2e](https://github.com/qlover/brain-toolkit/commit/6d37e2e559bb95773aa5a310d32614ca029514b8)) ([#131](https://github.com/qlover/brain-toolkit/pull/131))

  登录页按 phoneOtpProvider 展示提示；memory 不发短信，aliyun 不显示该提示。

- **pam:** 新增 pam_users 表存储平台管理员与应用用户档案 ([4568c62](https://github.com/qlover/brain-toolkit/commit/4568c62285a703d3090a19f7731e233b3c6beca3)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 实现 PamUsersRepo 与 PamUserService 及 platform admin 缓存 ([d0513f1](https://github.com/qlover/brain-toolkit/commit/d0513f10a0c09def27934d683e7c125823205577)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** OAuth 登录时自动 ensure pam_users 档案 ([f3c4995](https://github.com/qlover/brain-toolkit/commit/f3c4995dacb44a3d068d0f86024afa0313d5eb3c)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 引入 PlatformAdminPlugin 并收紧 /admin 页面与 site-settings API ([c76e2ed](https://github.com/qlover/brain-toolkit/commit/c76e2edbfdfb3dfbc91a4b3a0bcc94a643218229)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** Session 返回 platformAdmin 能力并接入客户端 capabilities store ([c74516f](https://github.com/qlover/brain-toolkit/commit/c74516fc7ed492acca111da0e9af924e92b6ce24)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 新增管理端用户搜索与 platform admin 切换 API ([8fd951a](https://github.com/qlover/brain-toolkit/commit/8fd951af1b3f633a505aada3f1cfbb9a1cc4601f)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 实现管理端用户列表与 platform admin 开关 UI ([325fde0](https://github.com/qlover/brain-toolkit/commit/325fde0caeb6c4255142bca97a092e6235d75346)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** Admin 入口与用户菜单仅对 platform admin 可见 ([a777f62](https://github.com/qlover/brain-toolkit/commit/a777f62e742770959ad42758bbed7b593e579e74)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 添加管理员路由并更新 AuthButtonUI 以使用 routerService ([b3bbea9](https://github.com/qlover/brain-toolkit/commit/b3bbea9145b92385d87c6d9ee76b8f27ef44e3c0)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

- **pam:** 站点设置 DB、服务层与 Admin/Public API ([b3933dc](https://github.com/qlover/brain-toolkit/commit/b3933dc326eafa0bc82d44017aa1fd7cd9eb2e38)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))
  - pam_site_settings 表与种子数据（无 updated_by / system.log_level）
  - SiteSettingsRepo/Service/Controller 与运行时缓存
  - /api/admin/site-settings、/api/public-config 及前端 API 封装

  Co-authored-by: Cursor <cursoragent@cursor.com>

- **pam:** 运行时配置改读站点设置并统一 OPENAI 环境变量 ([e46e130](https://github.com/qlover/brain-toolkit/commit/e46e13031875f65bf42221dc247113e6caf65851)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))

  Brain OAuth、CLI Token、预览图、OAuth CORS 等从 DB 站点设置读取；LOG_LEVEL 仍保留在 .env。

  Co-authored-by: Cursor <cursoragent@cursor.com>

- **pam:** Admin 站点设置页与后台布局优化 ([18297fc](https://github.com/qlover/brain-toolkit/commit/18297fc0e8dec6f662854151ddbca0713446cc00)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))

  站点设置管理 UI、侧栏抽屉/用户信息固定底栏、移动端适配与 i18n。

  Co-authored-by: Cursor <cursoragent@cursor.com>

#### 🐞 Bug Fixes

- **pam:** 头像菜单个人中心与管理后台改为链接跳转 ([f4bd16b](https://github.com/qlover/brain-toolkit/commit/f4bd16b402f8a219a0489216016eea5e01d0eb05)) ([#136](https://github.com/qlover/brain-toolkit/pull/136))

  使用 LocaleLink，并补齐必填 title，支持新开标签访问。

- **pam:** 加固手机号 OAuth 换票的 provider credentials ([c766636](https://github.com/qlover/brain-toolkit/commit/c766636a233bba4bc66956425d2f814b25c7b8a1)) ([#134](https://github.com/qlover/brain-toolkit/pull/134))

  无 cookie 签发 Supabase session，并在 consent 前补写
  provider_session_token，避免第三方 SSO 换票失败。

- **pam:** 手机号 OTP 登录写入 Supabase refresh 以支持 OAuth 换票 ([ef54891](https://github.com/qlover/brain-toolkit/commit/ef54891628a0df20c5890d51dd8ad119e2243a93)) ([#133](https://github.com/qlover/brain-toolkit/pull/133))

  自定义手机号登录此前只写空 refresh 的 cookie，第三方 /oauth/token 因缺少
  provider_session_token 失败；现改为 magiclink 换 session 并走 loginWithSession。

- **pam:** 首页工具栏筛选面板移动端 Modal 与桌面 Portal 定位 ([fdbfbde](https://github.com/qlover/brain-toolkit/commit/fdbfbde0a6fd868f89e631e969c86dd9526e889d)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

  移动端用 ResponsiveModal；桌面端 portal 固定定位并随滚动/resize 更新，避免被 overflow 裁剪。

- **pam:** 登录页客户端拉 public-config 并移除 Playground 链接 ([6d556eb](https://github.com/qlover/brain-toolkit/commit/6d556ebba441b101177c2ddddf359192ff548400)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))

  保持 SSG 壳子 + CSR 拉取登录开关；去掉需登录的 OAuth Playground 入口。

  Co-authored-by: Cursor <cursoragent@cursor.com>

- **pam:** 站点设置保存后立即生效并修复布尔值解析 ([ba6f460](https://github.com/qlover/brain-toolkit/commit/ba6f460a4c5de9e3dce4558fb62580631ed8c94c)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))

  public-config 禁用缓存；保存 auth 设置后清除客户端缓存；getBoolean 兼容 DB 字符串；保存成功提示。

- **pam:** 修复 Admin 布局 type-check 报错 ([a651a62](https://github.com/qlover/brain-toolkit/commit/a651a620c47ce4a45cf3e3d60472d3e441041d6b)) ([#129](https://github.com/qlover/brain-toolkit/pull/129))

  ComponentType/SVGProps 改从 react 导入；LocaleLink 补 title；users 页 AdminPageShell 补 children。

#### 📝 Documentation

- **pam:** 同步协作权限到 CLI 文档与 pamenv README ([c12acd6](https://github.com/qlover/brain-toolkit/commit/c12acd62568eafb00f5aef1af742e1ed1e5bd558)) ([#132](https://github.com/qlover/brain-toolkit/pull/132))

  说明 owner/admin/member 对 pull/push/remove 的差异；Web /docs/cli 与中英文 README 对齐。

#### ♻️ Refactors

- **pam:** 请求日志 API 迁至 /api/admin/request-logs 并支持全量查询 ([21475a0](https://github.com/qlover/brain-toolkit/commit/21475a0ca54bffd5c7b8ad06e2993951e1a0864d)) ([#130](https://github.com/qlover/brain-toolkit/pull/130))

## 2.7.0

### Minor Changes

#### ✨ Features

- **pam:** pam_search_projects 支持按时间排序 ([d13d790](https://github.com/qlover/brain-toolkit/commit/d13d790cb51b84a02d8e3ca9cd5bd2c6e089fa28)) ([#126](https://github.com/qlover/brain-toolkit/pull/126))

  新增 pamListSort 与 013 SQL，RPC 传入 sort_by/sort_order；统一首页 ISR 与 Facade 默认排序。

- **pam:** 列表筛选面板、排序与更新时间展示 ([e1e6a49](https://github.com/qlover/brain-toolkit/commit/e1e6a49ae9325673b54f387e13de5958233ffc33)) ([#126](https://github.com/qlover/brain-toolkit/pull/126))

  工具栏合并筛选/排序/视图切换；卡片与列表行展示 updated_at；补充中英文 i18n。

- **pam:** 新增 pam_search_projects RPC 与列表索引 ([bcdaaac](https://github.com/qlover/brain-toolkit/commit/bcdaaac760f68777c7156829636ba8b9708a087a)) ([#125](https://github.com/qlover/brain-toolkit/pull/125))

  单次 RPC 拉取分页项目与环境摘要；未部署时回退 PostgREST 搜索。附带列表索引与 PostgREST 错误识别工具。

- **pam:** 站点 Logo 代理 API 与列表头像 ([1315134](https://github.com/qlover/brain-toolkit/commit/1315134a8e2f31aaf54e0d9cd2bbd597bf5a8042)) ([#125](https://github.com/qlover/brain-toolkit/pull/125))

  新增 /api/pam/site-logo 二进制响应；列表头像经服务端抓取 favicon/logo，避免浏览器直连跨域。

- **pam:** 封面预览图、转让项目 UI，并移除列表删除 ([c6d6afb](https://github.com/qlover/brain-toolkit/commit/c6d6afba9678b45fcd0647d4f9e2c9e609f1b81f)) ([#124](https://github.com/qlover/brain-toolkit/pull/124))

  General 增加转让与封面字段；卡片/列表展示封面；首页不再提供删除入口。

- **pam:** 转让改为选人确认，封面改为截取入库可刷新 ([cff9e71](https://github.com/qlover/brain-toolkit/commit/cff9e71270081f65bb9087ff67ede71c1282e9ce)) ([#124](https://github.com/qlover/brain-toolkit/pull/124))

  转让打开弹层加载用户并搜索选择；封面从主环境 URL 截取后存
  Supabase Storage，支持重新截取（可配 PAM_SCREENSHOT_URL_TEMPLATE）。

- **pam:** 封面置顶，并优化转让选人与列表封面展示 ([8c01538](https://github.com/qlover/brain-toolkit/commit/8c0153876b44260efc7c8edef43be9e1b5fc7eaf)) ([#124](https://github.com/qlover/brain-toolkit/pull/124))

  General 封面移至首卡；转让用户搜索加缓存与 SQL 优化；卡片/列表
  封面与头像展示完善，弹层与环境变量行交互小改。

- **pam:** OTP 发送按 IP 限流 ([637bf4a](https://github.com/qlover/brain-toolkit/commit/637bf4a6f49164feaa299f2ebdc94c0cf58a3043)) ([#123](https://github.com/qlover/brain-toolkit/pull/123))

  邮箱/手机 OTP 发送前按客户端 IP 做 60s 冷却，避免刷验证码；附带单测。

- **pam:** 优化邮箱 magic link 登录并关闭注册页 ([1e69338](https://github.com/qlover/brain-toolkit/commit/1e69338f5da78151e436fdacb2f9dd487c48e9ea)) ([#123](https://github.com/qlover/brain-toolkit/pull/123))

  发送成功态、重发倒计时与文案补齐；/auth/register 重定向到登录。

#### 🐞 Bug Fixes

- **pam:** 列表分页越界 PGRST103 与 hasMore 校正 ([00e8516](https://github.com/qlover/brain-toolkit/commit/00e85169b570304e2428ab778e6d9594137fa892)) ([#125](https://github.com/qlover/brain-toolkit/pull/125))

  捕获 PostgREST 越界请求并返回空页；第 2 页起可选跳过 count；修正 planned count 导致的 hasMore 误判。

- **pam:** 首页列表状态与转让选人体验 ([592d46c](https://github.com/qlover/brain-toolkit/commit/592d46c2fb419340e6e3e9be18b72bed4c645445)) ([#125](https://github.com/qlover/brain-toolkit/pull/125))

  转让后重置列表；无限滚动去重与 total 校正；分类缓存；转让确认移入选人弹层。

- **pam:** Brain/CLI 会话下统一 owner 鉴权，并支持转让与封面字段 ([871c305](https://github.com/qlover/brain-toolkit/commit/871c3050729ab6bf8bc063194f23ae4dfe90cfb4)) ([#124](https://github.com/qlover/brain-toolkit/pull/124))

  删除/更新/详情改为 assertProjectOwner + admin 读写，避免仅有
  应用会话却无 Supabase cookie 时「能见按钮却无权限」。同步加入
  preview_image_url 与 transfer API（邮箱经 pam_auth_user_id_by_email）。

- **pam:** 未登录跳转登录页时保留当前语言 ([de31a31](https://github.com/qlover/brain-toolkit/commit/de31a3173547e933948ab13ddf28bee89d0d7a9b)) ([#124](https://github.com/qlover/brain-toolkit/pull/124))

  middleware redirectToPath、LocaleLink、/login 别名与 Brain OAuth
  错误回跳不再落到默认英文；localePage 补齐语言前缀。

- **pam:** AuthButton 登录链接改用 LocaleLink ([9ad49b6](https://github.com/qlover/brain-toolkit/commit/9ad49b6d66f69b4953ad8361bd199631c95fa69f)) ([#123](https://github.com/qlover/brain-toolkit/pull/123))

  未登录跳转登录页时保留当前语言前缀。

#### 📝 Documentation

- **pam:** CLI 文档补充 pull/push --file 用法 ([91ff907](https://github.com/qlover/brain-toolkit/commit/91ff90755918c5673ab6d85bc92412037cc73856)) ([#127](https://github.com/qlover/brain-toolkit/pull/127))

  Web /docs/cli 示例与 i18n 文案同步 pamenv --file 参数。

  Co-authored-by: Cursor <cursoragent@cursor.com>

#### ♻️ Refactors

- **pam:** 统一顶栏控件样式并增强 AuthButton ([11ac31d](https://github.com/qlover/brain-toolkit/commit/11ac31d2325363738ae2a7f84ca2e325a0fa5d4e)) ([#123](https://github.com/qlover/brain-toolkit/pull/123))

  抽取 headerChrome；登录态展示邮箱/登出，Pages 布局改用 AuthButton。

#### 🚀 Performance

- **pam:** 搜索/详情/环境 API 去重与按需加载 ([9636fff](https://github.com/qlover/brain-toolkit/commit/9636fff6c6a19cdcd7f4478528fbfc33b69967db)) ([#125](https://github.com/qlover/brain-toolkit/pull/125))

  服务端合并重复搜索请求；详情与环境分接口加载；Shell 缓存环境列表。

## 2.6.0

### Minor Changes

#### ✨ Features

- **pam:** 列表可见性筛选与 request log 审计白名单 ([4773555](https://github.com/qlover/brain-toolkit/commit/47735553a53eb4f625a05a13a826e2ba11ea3dc3)) ([#121](https://github.com/qlover/brain-toolkit/pull/121))

  工具栏支持全部/公开/私有筛选；审计改为 allowlist 仅记录变更类 API，并补单测。

- **pam:** 删除项目移至通用设置危险区 ([014ea86](https://github.com/qlover/brain-toolkit/commit/014ea86862a4c117d1b514c88c56bc4715921a21)) ([#120](https://github.com/qlover/brain-toolkit/pull/120))

  详情页顶栏去掉删除按钮，改到 General 危险区域；确认框默认文案走 i18n；升级 next-kit 至 ^1.1.0。

- **pam,brain-oauth:** create/update 支持 logo_uri 落库 ([ba126b4](https://github.com/qlover/brain-toolkit/commit/ba126b458bb7a6a2f06cce66fee3fb1e1632e610)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  本地扩展 Create/Update schema，Repo insert/update 写入 logo_uri（空串存 null）。

- **pam,brain-oauth:** developer apps 补齐 logo 预览与列表展示 ([c57a9dd](https://github.com/qlover/brain-toolkit/commit/c57a9dd76642c7ab61dfb055f79a4b02f883465e)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  表单增加 logo URL 与预览；列表展示头像与可点击 client_uri，并补充 i18n。

- **pam:** 新增项目分类 API 与 ISR 拉取 ([64ad2fc](https://github.com/qlover/brain-toolkit/commit/64ad2fc032573da5ce64a9abb3ee52f8f5d03cee)) ([#117](https://github.com/qlover/brain-toolkit/pull/117))

  Repo/Service 提供去重分类；公开分类走 unstable_cache，并暴露 GET /api/pam/categories。

- **pam:** 分类改为 API 建议列表并支持自由输入 ([2241750](https://github.com/qlover/brain-toolkit/commit/22417501ef7f8254f342d977ea8d4da1591aeed3)) ([#117](https://github.com/qlover/brain-toolkit/pull/117))

  去掉硬编码预设；列表 ISR 注入分类，表单/筛选使用动态选项与自定义输入。

#### 🐞 Bug Fixes

- **pam,brain-oauth:** 修复 rotate-secret URL 拼错导致 405 ([ef87e65](https://github.com/qlover/brain-toolkit/commit/ef87e65976403981978830408066cb0be7e8c071)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  apiClientRotateSecret 改为基于 API_CLIENTS_ROTATE_SECRET 生成路径，避免 POST 打到 detail 路由。

- **pam,brain-oauth:** 优化 developer apps 弹窗交互并修校验 ([1ebc86e](https://github.com/qlover/brain-toolkit/commit/1ebc86e983b72995cc89fb8014270c7dccdb435b)) ([#118](https://github.com/qlover/brain-toolkit/pull/118))

  编辑弹窗改为可滚动 sheet 与单行底栏；修正空 redirect URI 校验文案、详情加载竞态与 logo 破损态。

#### 🚀 Performance

- **pam:** 加速首页会话与分类接口，并加内存 KV 缓存 ([e6dc66d](https://github.com/qlover/brain-toolkit/commit/e6dc66d0cbc41479d7ef6531d9f14997eb0dd3ab)) ([#119](https://github.com/qlover/brain-toolkit/pull/119))

  session 改为 cookie 只读；分类走轻量查询 + TTL 缓存；热路径跳过 request log；复用 admin Supabase 客户端；AuthButton 避免 hydration 闪烁。

## 2.5.0

### Minor Changes

#### ✨ Features

- **pam:** 列表搜索分类筛选与移动端工具栏收紧 ([61a06e3](https://github.com/qlover/brain-toolkit/commit/61a06e390c8b0d07e111c8931ee6701a2b3d8b2d)) ([#115](https://github.com/qlover/brain-toolkit/pull/115))

  支持预设/自定义分类过滤、关键词高亮与搜索反馈；
  移动端隐藏标题文案、分类横滑，新增改为 FAB。

- **pamenv,pam:** 本地 CLI 隔离、API 错误 i18n 与 create_source ([3b93564](https://github.com/qlover/brain-toolkit/commit/3b93564206632da970426a37704642640b59f8f0)) ([#114](https://github.com/qlover/brain-toolkit/pull/114))

  支持 pamenv --local/--url/--domain 与 cwd .pam 隔离；结构化 PamCliApiError
  与 locale 缓存；将基础设施错误归一为 api:server\_\_error；CLI 建项走 admin
  客户端规避 RLS；pam_projects.create_source 记录创建来源（0=web，1=cli，2=fork）。

- **pam:** device 登录回传 locale，并完善 CLI locales API ([253a641](https://github.com/qlover/brain-toolkit/commit/253a641626ce395d9d6783a30f9f5735afde06dc)) ([#114](https://github.com/qlover/brain-toolkit/pull/114))

  浏览器 approve 带上当前页面语言，poll token 回传给 CLI；locales/json 在静态模式下正确返回 api 命名空间。

- **pam:** 增加 Brain PKCE 登录并暂时禁用 custom:brain ([73b4360](https://github.com/qlover/brain-toolkit/commit/73b4360346a0148ff1c1b6f748b713cab2d896c6)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  本地 brain-oauth 无法被云端 Supabase 回调时，用授权码+PKCE 直连建会话.

- **pam:** 登录页 Brain 按钮文案、图标与禁用提示 ([a4b7596](https://github.com/qlover/brain-toolkit/commit/a4b75965e05d0bd1a47cdaf97d79167c5f19cff5)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  对齐 GitHub 文案风格，补充 Brain/PKCE/Google/手机禁用说明，并使用 brain-oauth logo。

- **pam:** 非本地环境禁用 Brain PKCE 登录 ([5135cb6](https://github.com/qlover/brain-toolkit/commit/5135cb6f682b4be22e18f01a8d81926e87811cad)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  线上暂无跨域请求 Brain API 方案，仅 APP_ENV=localhost 可用。

#### 🐞 Bug Fixes

- **pam:** 修复 Brain PKCE 回调会话与 cookie 写入 ([1ec94ea](https://github.com/qlover/brain-toolkit/commit/1ec94eaa073ba745168bd2fbd008b34d1c578bcd)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  回调在 redirect 响应上设置 pam_session，并避免过大 token 导致 cookie 被丢弃。

- **pam:** 修复 Pages 退出跳转与主题 hydration ([8eced4f](https://github.com/qlover/brain-toolkit/commit/8eced4f2d46253caeb3e6aa38a2541c6d1da9307)) ([#113](https://github.com/qlover/brain-toolkit/pull/113))

  挂载 AppBridgePages，并用 ClientThemeProvider + timeZone 避免 Pages 控制台闪烁和退出失败。

## 2.4.0

### Minor Changes

#### ✨ Features

- **pam:** 拆分 / 落地页与公开 /projects 列表 ([d026c5f](https://github.com/qlover/brain-toolkit/commit/d026c5f3d3f9d37db93f85012fc9c05a7c366339)) ([#111](https://github.com/qlover/brain-toolkit/pull/111))

  将项目列表迁到 /projects，首页改为介绍落地（示意、用法、CLI、公开项目预览），详情返回指向列表。

- **pam:** 落地页增加版本与版权 footer ([a855340](https://github.com/qlover/brain-toolkit/commit/a8553402be54d9a6a917919276119f646ff7b8ac)) ([#111](https://github.com/qlover/brain-toolkit/pull/111))

- **pam:** 详情改用 slug，并支持删除与 CLI 环境管理 ([f768065](https://github.com/qlover/brain-toolkit/commit/f7680651b7333766bc8f4b79d20403eb36ffe6ca)) ([#110](https://github.com/qlover/brain-toolkit/pull/110))

  详情 URL 使用 slug（UUID 仍兼容跳转）；owner 可删除项目；fork 仅限他人公开项目。create/delete environment 走 admin 客户端，避免 CLI bearer 无 Supabase RLS session。

- **pamenv:** 新增 remove，push 延后创建缺失环境 ([ec49038](https://github.com/qlover/brain-toolkit/commit/ec490389cc6a37d57ac1a36f6f4eac64f2bf0e67)) ([#110](https://github.com/qlover/brain-toolkit/pull/110))

  缺失 -e 环境时先完成校验与确认，再一并创建并写入变量；新增 remove 两次确认删除；void 成功响应不再误报失败；补充 defaultEnvUrl 与文档。

#### 🐞 Bug Fixes

- **pam:** 鉴权就绪后再 ensure 首页项目列表 ([e4a11da](https://github.com/qlover/brain-toolkit/commit/e4a11da3250032394ecf1195af574820b20631d8)) ([#111](https://github.com/qlover/brain-toolkit/pull/111))

  避免游客先拉再登录重拉，以及从详情返回时重复拉取。

- **pam:** 允许非敏感环境变量为空字符串 ([57bd9a0](https://github.com/qlover/brain-toolkit/commit/57bd9a0509594e5cf97fd2c89653e2167533935e)) ([#110](https://github.com/qlover/brain-toolkit/pull/110))

  与 dotenv 的 KEY= 语义对齐，避免 pamenv push 因空值被 zod 拒绝。

## 2.3.0

### Minor Changes

#### ✨ Features

- **pam:** 支持 Fork 项目并剥离敏感变量 ([f6fa207](https://github.com/qlover/brain-toolkit/commit/f6fa2070dffdd3900f11a9aa190470389139798e)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  允许登录用户从可读项目派生私有副本，复制环境结构但不复制敏感值。

  Co-authored-by: Cursor <cursoragent@cursor.com>

#### 🐞 Bug Fixes

- **pam:** 移除 fork 测试中无效的 is_deleted 字段 ([d2e0c88](https://github.com/qlover/brain-toolkit/commit/d2e0c8895265e8b5d4033c51b80029b73706862c)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  PAMProjectDetail 不含 is_deleted，对齐类型以通过 tsc。

  Co-authored-by: Cursor <cursoragent@cursor.com>

- **pam:** 防止环境变量注释过长导致横向滚动 ([6ba47bf](https://github.com/qlover/brain-toolkit/commit/6ba47bf227c95d96f663e7af1d87a40987c250c3)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  长无断注释在导入后撑开布局，限制容器宽度并强制换行。

  Co-authored-by: Cursor <cursoragent@cursor.com>

- **pam:** 软删后释放 slug 供复用 ([b31ce59](https://github.com/qlover/brain-toolkit/commit/b31ce597652b28dd7120f061c4e057f058dc4d03)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  将全表 UNIQUE 改为仅未删除行唯一，并补充迁移脚本。

  Co-authored-by: Cursor <cursoragent@cursor.com>

#### 📝 Documentation

- 补充 pamenv init 与 Web CLI 文档 ([fd387c4](https://github.com/qlover/brain-toolkit/commit/fd387c4ca321c562967ddd2a118c8d231a9007a1)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  说明扫描默认值、环境规则、slug 软删复用及典型流程。

  Co-authored-by: Cursor <cursoragent@cursor.com>

- 补充 pamenv fork 与 Web CLI 文档 ([8f58563](https://github.com/qlover/brain-toolkit/commit/8f585631f0a3ed29e5d0b3312449b5549d9fbd08)) ([#108](https://github.com/qlover/brain-toolkit/pull/108))

  Co-authored-by: Cursor <cursoragent@cursor.com>

## 2.2.0

### Minor Changes

#### ✨ Features

- **pam:** 新增 pamenv CLI 使用文档页 ([f55f1b5](https://github.com/qlover/brain-toolkit/commit/f55f1b5e71c3f7b747aa2352323f4468a7e2b9b9)) ([#104](https://github.com/qlover/brain-toolkit/pull/104))

#### 📝 Documentation

- **pam:** 更新 CLI 文档页安装包名为 pamenv-cli ([7b3f206](https://github.com/qlover/brain-toolkit/commit/7b3f206e99d76e09ef80743185e3e2b8c90ba5e9)) ([#106](https://github.com/qlover/brain-toolkit/pull/106))

  安装示例改为 pamenv-cli，命令示例仍保持 pamenv。

## 2.1.0

### Minor Changes

#### ✨ Features

- **pam:** 新增 pamenv CLI 使用文档页 ([f55f1b5](https://github.com/qlover/brain-toolkit/commit/f55f1b5e71c3f7b747aa2352323f4468a7e2b9b9)) ([#104](https://github.com/qlover/brain-toolkit/pull/104))

## 2.0.0

### Major Changes

#### ✨ Features

- **pam:** 支持 CLI 鉴权、浏览器授权、环境导出与可吊销 Token ([90d73bc](https://github.com/qlover/brain-toolkit/commit/90d73bc62ca693f133e343cd001a76af098946a7)) ([#102](https://github.com/qlover/brain-toolkit/pull/102))

- **pam:** 环境变量 comments 原样导入展示与草稿导入 ([688a1d3](https://github.com/qlover/brain-toolkit/commit/688a1d3b9807f5f7accc6a725ea2268152e57721)) ([#102](https://github.com/qlover/brain-toolkit/pull/102))

- **pam:** 优化环境变量注释展示 UI ([855171b](https://github.com/qlover/brain-toolkit/commit/855171bf59cb4a9359ac4f2f9fadbd56014b4eda)) ([#102](https://github.com/qlover/brain-toolkit/pull/102))

## 1.0.0

### Major Changes

#### ✨ Features

- **pam:** 敏感变量加密、env 独立 API 与路径参数修复 ([26f0d3f](https://github.com/qlover/brain-toolkit/commit/26f0d3f8c837e38833d08de091ce1dcce8684d5c)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  支持敏感变量脱敏/合并落库加密，补齐环境 CRUD 与变量保存接口，并修复 buildApiWithPath 多参数覆盖问题。

- **pam:** 项目 general/environments 详情页并去掉列表编辑入口 ([85521b9](https://github.com/qlover/brain-toolkit/commit/85521b911ecb0993eb7d24d731cb1c2efbf4734c)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  新增详情壳与分字段保存/环境变量管理页，创建弹窗保留导入能力，列表点击进入 general。

- **pam:** AppApi 接入 AborterPlugin，补充 stop 与 PAMAbortId ([38bad45](https://github.com/qlover/brain-toolkit/commit/38bad458e6f557b2982861940d420e15b816ade7)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  为详情/环境读取接入 abortId，并对并发 searchProjects 做 inflight 去重。

- **pam:** 默认邮箱 OTP 登录并跳转首页 ([1d736d8](https://github.com/qlover/brain-toolkit/commit/1d736d8c7c9798a786ab9bbed1f35fd02883e685)) ([#93](https://github.com/qlover/brain-toolkit/pull/93))

  禁用手机号 Tab 点击，登录成功后统一回首页而非 developer 页面。

- **pam:** 首页预取公开列表并优化列表展示 ([088ef3b](https://github.com/qlover/brain-toolkit/commit/088ef3b23cbfee2487cd22c46bee8dfe64967b14)) ([#93](https://github.com/qlover/brain-toolkit/pull/93))

  通过 RSC/ISR 预取首屏公开项目消除 loading 闪烁，列表标题下方改为显示完整 URL。

#### 🐞 Bug Fixes

- **pam,brain-oauth:** 修复 next-kit 迁移后的类型与构建错误 ([ceb595a](https://github.com/qlover/brain-toolkit/commit/ceb595a495437c886956738be796d132d95c8322)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  放开 PAMSupabaseRepo.search 以支持 ilikeOr；transpile next-kit 并统一 corekit-bridge 版本，避免 ESM 目录导入失败。

- **pam,brain-oauth:** 修复 Pages SSG 时 next-intl Context 不一致 ([97cae46](https://github.com/qlover/brain-toolkit/commit/97cae46f938c5e4003e2c47b588a7b7b64425d89)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  i18n hook 改回 app 内调用 next-intl，只复用 kit 的 TranslateI18nUtil，避免预渲染 /about 等页时空 Error。

- **pam:** 语言切换时保留动态路由 params ([4eea15d](https://github.com/qlover/brain-toolkit/commit/4eea15d98d227e2a7d0554829b2b62f0c62b2d0f)) ([#99](https://github.com/qlover/brain-toolkit/pull/99))

  next-intl 的 usePathname 返回模板路径，切换语言时一并传入
  useParams，避免地址变成 /projects/[projectId]/general。

- **pam:** 非 owner 详情只读，并去掉 API 错误二次 toast ([620e83a](https://github.com/qlover/brain-toolkit/commit/620e83a6e29eff30c130b49836a2a0fa1d4ce6c2)) ([#98](https://github.com/qlover/brain-toolkit/pull/98))

  详情接口返回 is_owner；General/Environments 按 canEdit 禁用编辑；
  业务 catch 不再重复弹 DialogErrorPlugin 已处理的错误。

- **pam:** 加固 useStrictEffect 以兼容 Strict Mode 二次挂载 ([ebfb6ee](https://github.com/qlover/brain-toolkit/commit/ebfb6ee62ed0601e4982968993d2a6a6f2fe3d31)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

- **pam:** 忽略 AbortError，避免取消请求弹 toast 或刷错误日志 ([a193c83](https://github.com/qlover/brain-toolkit/commit/a193c83ccb06cfd6f1e5d91797cda1ad95d09bf4)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  Strict Mode 重挂与页面切换触发的取消视为预期行为。

- **pam,brain-oauth:** 中间件进页门禁并修复 Pages 主题闪烁 ([a5bdd08](https://github.com/qlover/brain-toolkit/commit/a5bdd08b95389b00abe5e6766e052b2a1b1bae0a)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  以 LOGINED_PAGES 为唯一进页鉴权，去掉 WithUserAuth 全屏门；Pages 补 favicon 与主题初始化脚本，主题菜单按偏好选中并同步 brain-oauth。

- **pam,brain-oauth:** ThemeSwitcher 使用 SupportedTheme 泛型 ([b1d3029](https://github.com/qlover/brain-toolkit/commit/b1d3029e15a7b0f473db17ae498d9a57565a8199)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  useTheme 默认不含 pink，导致 setTheme 类型报错。

- **pam:** 将 Next OAuth 模板文案替换为 PAM 品牌 ([2f31e57](https://github.com/qlover/brain-toolkit/commit/2f31e57db54bc83a2804125283c9c47602b769af)) ([#96](https://github.com/qlover/brain-toolkit/pull/96))

  更新首页/文档/授权/Playground 等 i18n 标识、manifest 名称与登出日志 auth_provider。

- **pam:** 避免裸 hidden 类被浏览器扩展覆盖显示 ([e30e743](https://github.com/qlover/brain-toolkit/commit/e30e74364f028dcb510a8aeb9be90d26a6bc0e85)) ([#95](https://github.com/qlover/brain-toolkit/pull/95))

  将 hidden + 响应式显示改为 max-\*:hidden，条件显隐改用 HTML hidden，避免 DeepL 等扩展注入的 .hidden 压过 Tailwind utilities。

- **pam,brain-oauth:** 恢复误改样式并同步去掉裸 hidden ([cc20228](https://github.com/qlover/brain-toolkit/commit/cc20228ab5b593c0596e87e11364cbcce25ecb08)) ([#95](https://github.com/qlover/brain-toolkit/pull/95))

  还原登录表单 max-w-[420px] 与 PAMForm 圆角；brain-oauth 仅替换 hidden 写法。

- **pam:** OAuth token/userinfo/revoke 返回扁平 RFC JSON ([02855a3](https://github.com/qlover/brain-toolkit/commit/02855a3307c165bf3b1562a2784f9a9e5ee811e9)) ([#94](https://github.com/qlover/brain-toolkit/pull/94))

  兼容 Supabase 等标准 OAuth 客户端，不再使用 { success, data } 信封。

- **web:** 更新 OAuth 授权流程以强制登录 ([7c991fa](https://github.com/qlover/brain-toolkit/commit/7c991fa7790c4d8d485a8abda3abe8c2afa96df7)) ([#94](https://github.com/qlover/brain-toolkit/pull/94))

  将 `ROUTE_OAUTH_AUTHORIZE` 添加至 `LOGINED_PAGES`，确保未登录用户访问授权页时自动重定向至登录页面，并在登录后返回授权页

- **pam:** 修复 OAuth token 被加 locale 及 refresh token 存储错误 ([773edfc](https://github.com/qlover/brain-toolkit/commit/773edfce0106a032c908669c3313680686f47e76)) ([#93](https://github.com/qlover/brain-toolkit/pull/93))

  跳过 /oauth/token 等机器端点的 i18n 重写，并将 provider_session_token 改为存储 Supabase refresh token，避免 PKCE 换票 invalid_grant。

#### ♻️ Refactors

- **pam:** 迁移至 @qlover/next-kit 并清理无用代码 ([1b0f5a4](https://github.com/qlover/brain-toolkit/commit/1b0f5a4075edc2ced794831cfbd2b1076e6d7b7b)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  将 schema、校验器、仓储、通用 UI/工具改为复用 next-kit，并移除未使用的演示与残留实现。

- **brain-oauth:** 迁移至 @qlover/next-kit 并清理无用代码 ([f55d54c](https://github.com/qlover/brain-toolkit/commit/f55d54c310fd2dc3534ad767c7e0d103b3f5c485)) ([#100](https://github.com/qlover/brain-toolkit/pull/100))

  与 pam 对齐复用 next-kit，删除应用内重复模块及未接线的死代码。

- **pam:** 列表进详情改为 next-intl Link ([154ab48](https://github.com/qlover/brain-toolkit/commit/154ab48656494511b3dc7fdf56e2ae9b484c4ead)) ([#99](https://github.com/qlover/brain-toolkit/pull/99))

  用带 locale 的 Link 替换 button + onOpen，悬停/新开页都能保留语言前缀。

- **pam:** 项目详情路径统一为 route.ts 常量 ([f270c51](https://github.com/qlover/brain-toolkit/commit/f270c517cb6b8a3d6207ebec32c709467c71d388)) ([#99](https://github.com/qlover/brain-toolkit/pull/99))

  抽出 ROUTE*PROJECT*\* 模板，供 next-intl pathnames 与 Link/跳转复用。

- **pam:** 按列表/项目壳/general/environments 拆分 i18n ([1cd92d1](https://github.com/qlover/brain-toolkit/commit/1cd92d13076583f33855911fde803179c0ce1fa1)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  将原 page_pam 文案拆到对应页面命名空间，并为共用 env 表单抽离 PAMEnvFormI18n 结构类型。

- **pam:** 详情由 Shell 统一拉取，General 复用 context ([7e20409](https://github.com/qlover/brain-toolkit/commit/7e20409e9747018250588f41ea96209ddfd3d3c8)) ([#97](https://github.com/qlover/brain-toolkit/pull/97))

  去掉 General 二次 getProjectDetail；列表与环境挂载改用 useStrictEffect + stop。

- **pam:** 同步 next-oauth 邮箱登录 PKCE 流程 ([332f9ff](https://github.com/qlover/brain-toolkit/commit/332f9fffd74843606c21d87c29924995473b8fb7)) ([#93](https://github.com/qlover/brain-toolkit/pull/93))

  将 magic link 从 hash token 改为服务端 PKCE 换 session，并规范化 SITE_URL 与回调页 bootstrap 时机。

## 0.3.0

### Minor Changes

#### ✨ Features

- **pam:** 未登录隐藏新建与编辑删除入口 ([592a82a](https://github.com/qlover/brain-toolkit/commit/592a82ad5d53cc6da3274131a804c093fc2e43ea)) ([#91](https://github.com/qlover/brain-toolkit/pull/91))

  按登录态控制工具栏新建、列表/卡片操作与弹窗，访客不再看到 mutate 按钮。

- **pam:** 登录页改为 PAM 品牌文案并展示版本号 ([1877a4f](https://github.com/qlover/brain-toolkit/commit/1877a4fd0433741e19b1309dea4ad670a0e9e248)) ([#91](https://github.com/qlover/brain-toolkit/pull/91))

  禁用尚未支持的手机登录 Tab，登录成功后回到首页。

## 0.2.0

### Minor Changes

#### ✨ Features

- **pam:** 优化搜索 UX 与多字段命中率 ([6bf773a](https://github.com/qlover/brain-toolkit/commit/6bf773abca5e32dc1289418b7f10415de55efb7e)) ([#88](https://github.com/qlover/brain-toolkit/pull/88))

  将 FTS 改为项目文本字段 ILIKE，缩短防抖并避免搜索闪空；列表同时展示分类与技术栈。

- **pam:** 将列表与卡片 UI 对齐 v3 原型 ([3b657a0](https://github.com/qlover/brain-toolkit/commit/3b657a0446e600ddc15f393bbeb470690aa10308)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  仅私有显示锁、文字操作菜单（分组与删除红色）、环境 chip 原型配色，以及锁与环境入口的响应式尺寸。

- **pam:** 优化列表与卡片布局密度与交互 ([124d07e](https://github.com/qlover/brain-toolkit/commit/124d07ee49dbd39fed60585b7f98eaad55582e4f)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  大屏列表三行排布并加大标题；去掉多余打开仓库/部署入口；userId 可省略复制；卡片收紧空状态与 logo 内边距，并同步 v3 原型。

- **pam:** 对齐新建编辑弹窗表单到 v3 原型 ([d38820d](https://github.com/qlover/brain-toolkit/commit/d38820dae538d147c36fa2653151e0dab7c5d5a1)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  统一 field 样式与可见性切换，操作栏移入 Modal footer，并修正 secondary/elevated 背景层次。

- **pam:** Integrate sonner for toast notifications and enhance dialog handling ([ddc54fc](https://github.com/qlover/brain-toolkit/commit/ddc54fcf9933c18be114110c73e18dfc6e87f808)) ([#84](https://github.com/qlover/brain-toolkit/pull/84))
  - Removed deprecated '@ant-design/icons' in favor of '@heroicons/react' for a more modern icon set.
  - Introduced sonner for toast notifications, replacing Ant Design's message component in DialogHandler.
  - Updated DialogHandler to utilize a React-based confirm dialog through DialogUIHost.
  - Refactored PAM components to support new icon imports and improved user feedback mechanisms.
  - Added new icons for GitHub and Google, enhancing the visual consistency across the application.

- **pam:** Enhance internationalization support and update schema handling ([a70d67b](https://github.com/qlover/brain-toolkit/commit/a70d67b5821c812247e6ef62ad1e21524f6aedb0)) ([#83](https://github.com/qlover/brain-toolkit/pull/83))
  - Added new `@locales/*` path mappings in `tsconfig.json` and `vitest.config.ts` for improved localization management.
  - Introduced `i18nKey.ts` schema for validating i18n keys, including utility functions for key manipulation.
  - Updated `i18nKeyScheam.ts` to utilize the new `I18N_KEY_PATTERN` from `i18nKey.ts`.
  - Refactored `loadMessages.ts` to load locale files using the new path mappings.
  - Added ambient module declarations for locale JSON files in `locales.d.ts` to support TypeScript integration.
  - Updated `DialogErrorPlugin.ts` to use the new i18n key validation method.

- **pam:** Update tailwind theme integration and enhance CSS generation ([cbd45a3](https://github.com/qlover/brain-toolkit/commit/cbd45a3aca944b04f404f25a2c14c2abdcb14981)) ([#83](https://github.com/qlover/brain-toolkit/pull/83))
  - Updated `@qlover/tailwind-theme` dependency to version ^0.3.0 in `package.json`.
  - Refactored CSS imports in `tailwind.css` to use generated theme file.
  - Introduced `generateAppThemeCss` utility to create a slim theme CSS file based on supported themes.
  - Integrated theme CSS generation in `next.config.ts` for both PAM and brain-oauth examples.
  - Added local IP address detection for development environments in `next.config.ts`.
  - Updated `.gitignore` to include generated styles directory and ensure proper file exclusions.

- **pam, brain-oauth:** Upgrade ESLint configuration and dependencies for improved linting ([099fe47](https://github.com/qlover/brain-toolkit/commit/099fe472b3a519c0f9697526f8bd66105182dbbc)) ([#83](https://github.com/qlover/brain-toolkit/pull/83))
  - Updated ESLint and related plugins to version 10.x in `package.json` for both `pam` and `brain-oauth`.
  - Refactored ESLint configuration to utilize `@eslint/js` and `eslint-plugin-import-x`.
  - Enhanced ESLint rules and settings for better code quality and consistency.
  - Integrated new theme provider from `@wrksz/themes` in layout components for improved theming support.
  - Updated README and other documentation to reflect changes in theme integration.

- **pam:** Enhance session management and improve authentication flow ([df43a83](https://github.com/qlover/brain-toolkit/commit/df43a83bd56f0e73802b25200944c9e0e27645d8)) ([#82](https://github.com/qlover/brain-toolkit/pull/82))
  - Added `hasSessionFromRequest` method in `OAuthSessionService` to check for valid sessions from requests.
  - Introduced `GUEST_ONLY_AUTH_PAGES` constant to define routes accessible only to unauthenticated users.
  - Implemented `isAuthGuestOnlyPath` function to redirect authenticated users away from guest-only routes.
  - Updated `proxy` middleware to handle redirection based on session status.
  - Refactored login and register pages to utilize `PageI18nProvider` for improved internationalization support.

- **pam:** Add PAM logo and update layout to include header logo ([fcb1053](https://github.com/qlover/brain-toolkit/commit/fcb1053a9a11eb6682de51b52b876f69477e5f2b)) ([#82](https://github.com/qlover/brain-toolkit/pull/82))

- **apps-pam:** Init PAM project ([9eb7818](https://github.com/qlover/brain-toolkit/commit/9eb78181bd02d4bbded9f172b9156a3f9b874cc0)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **pam:** Refactor code structure for improved readability and maintainability ([b59861e](https://github.com/qlover/brain-toolkit/commit/b59861e60bc0a6a1ab2571066e8683454b1ab225)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **repo:** implement BaseRepository and SupabaseRepo for enhanced data handling ([601c8c1](https://github.com/qlover/brain-toolkit/commit/601c8c1c643df611c4d7a2e333687562d61758bd)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- add PAM project and environment management with RLS and search functionality ([638ebc3](https://github.com/qlover/brain-toolkit/commit/638ebc364f6d59769a44e028c75d5e164c9b9204)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - Create SQL schema for pam_projects and pam_environments with necessary indexes and triggers.
  - Implement row-level security policies for project and environment access control.
  - Add sample data insertion script for testing purposes.
  - Develop PAMController to handle project search requests.
  - Introduce PAMService and PAMProjectRepo for project management and search operations.
  - Create validation and schema definitions for project and environment data.
  - Update API routes to include new search endpoint for PAM projects.
  - Enhance localization for home page titles and keywords.

- **repo:** add user_id parameter description to search method for clarity ([32df417](https://github.com/qlover/brain-toolkit/commit/32df41706e10f1105bd957cc311c6e1ba446faaa)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **auth:** enhance user session management and update user retrieval methods ([6e258ba](https://github.com/qlover/brain-toolkit/commit/6e258bad3a0b9d1634bb294df3ab318916db460f)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **pam:** Enhance project update functionality and API authentication ([72c223c](https://github.com/qlover/brain-toolkit/commit/72c223c210767c569f17699f3c0c9ae2ecbd08c7)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - feat(pam): implement project update functionality with environment handling
  - feat(pam): refactor Supabase client handling and enhance API authentication
  - feat(pam): enhance project update functionality with RPC support and environment management

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Implement project creation API and related schema updates ([c160fcd](https://github.com/qlover/brain-toolkit/commit/c160fcdde51718cb6a3f2c7fdfdcffde41e1d95a)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Implement PAM project management and user session enhancements ([8f69654](https://github.com/qlover/brain-toolkit/commit/8f696541f1028bdaf34c77809c8b8e1d9fe6d436)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - feat(pam): Implement PAM search functionality with new API and facade structure
  - fix(pam): Simplify user session refresh logic in SupabaseOAuthProvider
  * Introduced a new `toUserSchema` function to streamline user profile transformation.
  * Updated `refreshUser` and `getUserInfo` methods to utilize the new function for returning user data.
  * Enhanced error handling for missing refresh tokens during session retrieval.
  - feat(pam): Update dependencies and enhance project schema
  * Added `@hookform/resolvers` dependency with version 5.4.0.
  * Updated `@qlover/oauth-wrapper` to version 0.6.2.
  * Introduced `react-hook-form` dependency with version 7.80.0.
  * Modified `PAMProjectSchema` to include `is_deleted` field for soft deletion management.
  * Enhanced user session handling in `UserController` and `OAuthUserService` for improved user data retrieval.
  * Added validation for unique environment names in project schemas.
  - feat(pam): Implement project creation and management features
  * Added a new `ResponsiveModal` component for project creation.
  * Introduced `PAMForm` and `PAMFormEnvironments` components for handling project input and environment variables.
  * Updated `PAMFacade` to include methods for creating projects with environment support.
  * Enhanced `PAMApi` to support project creation API calls.
  * Refactored `PAMProjectCard` and `PAMProjectList` components to utilize the new project schema.
  * Improved user experience with form validation and dynamic slug generation.

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>
  Co-authored-by: QRenjie <renjie.qin@brain.im>

- **pam:** Refactor PAM project schemas and enhance API handling and UI ([cb48ca9](https://github.com/qlover/brain-toolkit/commit/cb48ca9c5f1d6725c31c046081736e4a6534c203)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - refactor(pam): Update PAM project schemas and interfaces for improved API handling
  * Introduced `PAMApiProjectSchemaType` to represent API responses, enhancing data handling in the project management flow.
  * Updated `PAMController`, `PAMService`, and related interfaces to utilize the new schema type for search functionality.
  * Refactored `PAMProjectRepo` to implement a new search parameters interface, allowing for user-specific data retrieval.
  * Adjusted UI components to align with the new schema, ensuring consistent data representation across the application.
  - refactor: update PAM project schemas and interfaces for improved type safety
  * Changed PAM project schemas to use more descriptive types, including renaming and restructuring.
  * Updated interfaces across the PAM service and repository layers to reflect new schema types.
  * Refactored search and create project methods to utilize the new types, enhancing type safety and clarity.
  * Introduced a new utility type `Join` for better handling of environment fields in queries.
  * Adjusted frontend components to align with updated types, ensuring consistency across the application.
  - feat(pam): Enhance project management with detail and edit functionalities, including API integration and UI updates
  - feat: Refactor PAM project and environment schemas, update repository and service logic
  * Updated BaseRepository to allow default type for generic parameters.
  * Refactored PAMProjectRepo to utilize new environment schemas and improve type safety.
  * Introduced validation for environment names and IDs in PAMService.
  * Added new error identifiers for environment ID and variable key duplication.
  * Updated routes and API interfaces to reflect changes in project and environment handling.
  * Enhanced PAMForm and PAMFormEnvironments components to support new schemas and validation logic.
  * Improved overall type definitions for project and environment handling in schemas.
  - feat(pam): Update project schemas and interfaces for improved handling, enhance UI components with Ant Design icons, and remove unused modal component
  - feat(pam): Refactor PAMToolbar to include create button and update styles for improved UI

  ***

  Co-authored-by: QRenjie <renjie.qin@brain.im>
  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Implement project deletion functionality and update related components ([927ac11](https://github.com/qlover/brain-toolkit/commit/927ac116ed3a102fd62b3d6f70c70bbb3e7c017b)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **pam:** Update default search parameters to include sorting by visibility ([4c2377e](https://github.com/qlover/brain-toolkit/commit/4c2377ef9370bbe37f10ce37e75cd1d3339bd86c)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **pam:** Stability fixes for infinite scrolling and paginated sorting in the project list ([57d6e02](https://github.com/qlover/brain-toolkit/commit/57d6e029f2721381ba27293785f5731410744674)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - fix(pam): Update .gitignore to include .vscode and ensure .cache is properly ignored
  - feat(pam): Add infinite scrolling functionality for project list and integrate load more trigger component
  * Introduced `PAMFacadeInfinite` to manage infinite scrolling behavior for project lists.
  * Implemented `PAMLoadMoreTrigger` component to handle loading more projects as the user scrolls.
  * Updated `PAMRoot` to utilize the new infinite scrolling features, enhancing user experience with seamless data loading.
  * Refactored existing project management logic to support the new loading strategy.
  - refactor(pam): Simplify user info retrieval by updating return type in OAuthWrapperController
  * Removed unused import of OAuthUserInfoResponse.
  * Changed return type of getUserInfo method to Promise<UserSchema> for improved clarity and type safety.

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Implement handler for successful project creation to reset project list ([dfbd307](https://github.com/qlover/brain-toolkit/commit/dfbd3076ae03901e3e5c768a7d5ed261d45a2047)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - Added `handlerCreateSuccess` method to manage post-creation logic, resetting the project list and reloading from the first page.
  - Integrated this method into the project creation flow to enhance user experience by ensuring the latest data is displayed after a project is created.

  Co-authored-by: QRenjie <renjie.qin@brain.im>

- **pam:** Enhance internationalization support and refactor environment handling ([f2e203c](https://github.com/qlover/brain-toolkit/commit/f2e203c86310d494b8fa9314d49ce34bd3867644)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - feat(pam): Implement handler for successful project creation to reset project list (#78)
  * Added `handlerCreateSuccess` method to manage post-creation logic, resetting the project list and reloading from the first page.
  * Integrated this method into the project creation flow to enhance user experience by ensuring the latest data is displayed after a project is created.

  Co-authored-by: QRenjie <renjie.qin@brain.im>
  - feat(pam): Enhance internationalization support and refactor environment handling
  * Added new validation messages for required environment variable keys and values in `validators.ts`.
  * Introduced a new `page.pam.ts` file for PAM page-specific internationalization strings, including titles, descriptions, and labels.
  * Refactored `PAMI18n.ts` to integrate new internationalization keys and improve structure.
  * Updated `PAMEnvironmentSchema.ts` to utilize new validation messages for environment variables.
  * Replaced hardcoded strings in various components with internationalized strings from `PAMI18n`, enhancing localization support.
  * Removed deprecated `PAMEnvironmentBlock` component and replaced it with a more modular `PAMFormEnvironmentBlock` for better maintainability.
  * Improved user feedback and error handling in forms related to environment variables.

  Co-authored-by: QRenjie <renjie.qin@brain.im>

  ***

  Co-authored-by: QRenjie <renjie.qin@brain.im>
  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Add PAM page subtitle and enhance styling components ([52e6c39](https://github.com/qlover/brain-toolkit/commit/52e6c3981f9691a3dd7f09727ae835d8b46df2a5)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - Introduced a new subtitle for the PAM page to improve user context and navigation.
  - Added a new `pam.css` file containing presentation utilities for better UI consistency.
  - Updated various components to utilize the new styles, enhancing the overall visual experience.
  - Refactored existing components to improve styling and maintainability, including updates to `PAMForm`, `PAMProjectCard`, and `PAMToolbar` for better alignment with design standards.

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Implement keyword search functionality in PAMToolbar and update interface ([7bd4070](https://github.com/qlover/brain-toolkit/commit/7bd4070793bae3389d0f8e81d2eb01c0e2a2d30a)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Update event_category to event_type in OAuth routes and enhance type definitions ([622a919](https://github.com/qlover/brain-toolkit/commit/622a919a148a6b703ea8f74cec586ddd7d187fdb)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

#### 🐞 Bug Fixes

- **apps:** 稳定 Dropdown 定位并消除首次展开闪动 ([c8d5514](https://github.com/qlover/brain-toolkit/commit/c8d5514c4282afe7eb7b77fcd11a01ff912ab466)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  先按最终 minWidth 测量再显示，并忽略 ResizeObserver 首次回调，避免打开时位置跳动。

- **pam:** 修正列表项 host 链接截断布局 ([d66b0c7](https://github.com/qlover/brain-toolkit/commit/d66b0c726aeab950d21e36918dff1cbdd148753a)) ([#87](https://github.com/qlover/brain-toolkit/pull/87))

  将 truncate 放到外层容器，避免 a 标签自身影响省略显示。

- **pam:** Correct package name and version in package.json; update changelog header ([c9d43d4](https://github.com/qlover/brain-toolkit/commit/c9d43d4c4b2fda92a70d8b846bf4d0ac206f433a)) ([#82](https://github.com/qlover/brain-toolkit/pull/82))

- **pam:** Update PAMVariableSchema to make id optional and refactor PAMFormEnvironments for improved variable handling ([a25fd85](https://github.com/qlover/brain-toolkit/commit/a25fd85f22e51102158a9d4e0318c3d21952d48a)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - Made the `id` field in `PAMVariableSchema` optional to allow for more flexible variable management.
  - Refactored `PAMFormEnvironments` to streamline the addition, update, and removal of environment variables, ensuring proper handling of key-value pairs and maintaining unique identifiers for each variable.
  - Enhanced validation checks for incomplete variables and improved user feedback in the UI.

  Co-authored-by: QRenjie <renjie.qin@brain.im>

- **pam:** Update PAMFormEnvironments to use PAMEnvWriteable and improve linting scripts ([edefc7b](https://github.com/qlover/brain-toolkit/commit/edefc7b46321cf25d391175f65f69816fec0bb42)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **pam:** Enhance session handling by adding error management for used refresh tokens ([a4c9166](https://github.com/qlover/brain-toolkit/commit/a4c9166596e99f0804435807b2be179765a7ef90)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

#### ♻️ Refactors

- **pam:** remove unused view mode storage key and enhance configuration ([dea1d77](https://github.com/qlover/brain-toolkit/commit/dea1d775978d5e1513535082c4df45e5ea80ca6c)) ([#86](https://github.com/qlover/brain-toolkit/pull/86))
  - Removed the `pamViewModeStorageKey` from `common.ts` as it was no longer utilized.
  - Introduced `pamStorageKey` in `SeedConfigInterface` to manage PAM state persistence.
  - Updated `AppConfig` to initialize `pamStorageKey` from environment variables.
  - Refactored `PAMFacade` to utilize the new `pamStorageKey` for state management.
  - Adjusted `PAMRoot` to apply persisted view mode after component mount for improved user experience.

- **apps:** replace shell antd with lightweight UI primitives ([c4f7c55](https://github.com/qlover/brain-toolkit/commit/c4f7c55a1efaf7b90b204853d52263357870c77e)) ([#85](https://github.com/qlover/brain-toolkit/pull/85))

  Align brain-oauth and pam with fe-base: local Button/Dropdown/Tooltip/Table,
  antd-free ClientRootProvider, and drop global antd CSS from the app shell.

- **pam:** code structure for improved readability and maintainability ([12a375a](https://github.com/qlover/brain-toolkit/commit/12a375a97113121ec047ebf63658acc89bb4cd99)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))

- **pam:** Refactor PAM to replace SupabaseBridge with SupabaseRepo across services ([8b9e2c0](https://github.com/qlover/brain-toolkit/commit/8b9e2c00e55b497967ea260a5ab3bfd90eeef00c)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - refactor(pam): replace SupabaseBridge with SupabaseRepo in OAuth provider
  - refactor(pam): remove SupabaseBridge and replace with SupabaseRepo across services and interfaces
  - refactor(pam): remove SupabaseBridge and integrate SupabaseRepo across repositories and services
  - refactor(pam): remove SupabaseBridge and replace with SupabaseRepo in Locales and PAMProject repositories
  - refactor(pam): remove SupabaseBridge and update related interfaces and services to use Resource types

  ***

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>

- **server:** Update server interfaces and context management ([e1dade5](https://github.com/qlover/brain-toolkit/commit/e1dade5497ee57c6176cf3791ccf4758b927a892)) ([#64](https://github.com/qlover/brain-toolkit/pull/64))
  - Replaced `ServerInterface` with `BootstrapServerInterface` in `BootstrapServer` and `NextApiServer`.
  - Introduced `ServerContext` and `ServerContextInterface` to manage server state and context.
  - Removed `ServerStateInterface` and refactored related logic to use the new context management.
  - Updated `RequestLogsRepository` and `OAuthUserService` to utilize the new context for state management.
  - Enhanced `NextApiHandler` to handle context-based operations.
  - Refactored `SupabaseOAuthProvider` to align with new context structure.
  - Adjusted various plugins and handlers to integrate with the new server context.

  Co-authored-by: QRJ <github-actions[bot]@users.noreply.github.com>
