import { MemoryKvCacheService } from '@brain-toolkit/next-app-kit/server';
import {
  ResourceSearchParams,
  ResourceSearchResult
} from '@qlover/corekit-bridge';
import { ExecutorError } from '@qlover/fe-corekit/executor';
import { uuidSchema } from '@qlover/next-kit/common';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { v4 as uuid } from 'uuid';
import { hasOrgPermission } from '@shared/auth/orgRole';
import { PermissionKey } from '@shared/auth/permissionKeys';
import { inject, injectable } from '@shared/container';
import { PAMEnvDotenvSerializeUtil } from '@shared/utils/PAMEnvDotenvSerializeUtil';
import { PAMEnvSensitivePlaceholderUtil } from '@shared/utils/PAMEnvSensitivePlaceholderUtil';
import { PAMEnvVariableMergeUtil } from '@shared/utils/PAMEnvVariableMergeUtil';
import { PAMEnvVariableNormalizeUtil } from '@shared/utils/PAMEnvVariableNormalizeUtil';
import { PAMEnvVariableRedactUtil } from '@shared/utils/PAMEnvVariableRedactUtil';
import { PAMProjectForkUtil } from '@shared/utils/PAMProjectForkUtil';
import { parsePAMSiteUrl } from '@shared/utils/PAMSiteIconUtil';
import { toBusinessEmail } from '@shared/utils/pamUserIdentity';
import {
  API_LOGIN_REQUIRED,
  API_PERMISSION_DENIED,
  API_PAM_FORK_OWN_PROJECT,
  API_PAM_FORK_NOT_PUBLIC,
  API_PAM_ENV_ID_NOT_EXISTS,
  API_PAM_ENV_NAME_EXISTS,
  API_PAM_ENV_NOT_FOUND,
  API_PAM_ENV_PROTECTED,
  API_PAM_DEPLOY_DEK_INVALID,
  API_PAM_DEPLOY_DEK_PROJECT_MISMATCH,
  API_PAM_ENV_RESOLVE_SEAL_FAILED,
  API_PAM_ENV_RESOLVE_SEAL_REQUIRED,
  API_PAM_PROJECT_NOT_FOUND,
  API_PAM_SLUG_EXISTS,
  API_PAM_TRANSFER_TO_SELF,
  API_PAM_TRANSFER_OWNER_ONLY,
  API_PAM_DELETE_OWNER_ONLY,
  API_PAM_TRANSFER_USER_NOT_FOUND,
  API_PAM_PREVIEW_CAPTURE_FAILED,
  API_PAM_PREVIEW_URL_MISSING,
  API_PAM_SITE_URL_INVALID,
  API_PAM_VARIABLE_KEY_DUPLICATE,
  API_PAM_VARIABLE_PLACEHOLDER_INVALID,
  API_PAM_VARIABLE_VALUE_REQUIRED
} from '@config/i18n-identifier/api';
import { I } from '@config/ioc-identifiter';
import { PAM_SITE_SETTING_KEYS } from '@config/pamSiteSettings';
import type {
  PAMEnvAccessAction,
  PAMEnvAccessContext,
  PAMEnvAccessLog,
  PAMEnvCreate,
  PAMEnvReplaceVariables,
  PAMEnvResolve,
  PAMEnvResolveByName,
  PAMEnvResolvedEnvironment,
  PAMEnvResolveSealEnvelope,
  PAMEnvResolvedVariable,
  PAMEnvSettings,
  PAMEnvWriteable,
  PAMVariable
} from '@schemas/PAMEnvironmentSchema';
import type { PAMProjectAccessRole } from '@schemas/PAMProjectCollaboratorSchema';
import {
  SearchPAMProject,
  PAMProjectEnvKey,
  PAMProjectDetail,
  PAMProjectUpdate,
  PAMProjectCreate,
  PAMPublicType,
  PAMCreateSourceType,
  type PAMCreateSource,
  type PAMProjectFork,
  type PAMProjectTransfer,
  type PAMAuthUserSummary,
  type PAMProjectRaw
} from '@schemas/PAMProjectSchema';
import type { SeedServerConfigInterface } from '@interfaces/SeedConfigInterface';
import type {
  PAMServiceInterface,
  ProjectDetailParams
} from '@server/interfaces/PAMServiceInterface';
import { PamEnvAccessLogsRepo } from '@server/repositorys/PamEnvAccessLogsRepo';
import { PAMProjectRepo } from '@server/repositorys/PAMProjectRepo';
import { PamTeamMembersRepo } from '@server/repositorys/PamTeamMembersRepo';
import { PamUsersRepo } from '@server/repositorys/PamUsersRepo';
import { SiteSettingsService } from '@server/services/SiteSettingsService';
import { PAMEnvSecretEncryption } from '@server/utils/PAMEnvSecretEncryption';
import {
  capturePageScreenshot,
  resolveProjectCaptureUrl
} from '@server/utils/PAMPreviewCaptureUtil';
import { PamResolveSealRegistry } from '@server/utils/PamResolveSealRegistry';
import { fetchSiteLogoForUrl } from '@server/utils/PAMSiteLogoFetchUtil';
import type { FetchedSiteLogo } from '@server/utils/PAMSiteLogoFetchUtil';
import { projectAccessFlags } from '@server/utils/projectAccessRole';
import { OAuthUserService } from './OAuthUserService';
import { PAMCategoryCacheService } from './PAMCategoryCacheService';
import { PamCiUserResolver } from './PamCiUserResolver';
import { PamCliTokenService } from './PamCliTokenService';
import { PamPermissionService } from './PamPermissionService';
import { PamTeamService } from './PamTeamService';
import type { LoggerInterface } from '@qlover/logger';

const AUTH_USERS_SEARCH_CACHE_TTL_MS = 45_000;
const AUTH_USERS_SEARCH_LIMIT = 20;

@injectable()
export class PAMService implements PAMServiceInterface {
  @inject(PAMProjectRepo)
  protected readonly projectRepo!: PAMProjectRepo;

  @inject(OAuthUserService)
  protected readonly userService!: OAuthUserService;

  @inject(I.AppConfig)
  protected readonly serverConfig!: SeedServerConfigInterface;

  @inject(SiteSettingsService)
  protected readonly siteSettings!: SiteSettingsService;

  @inject(MemoryKvCacheService)
  protected readonly kv!: MemoryKvCacheService;

  @inject(PamCliTokenService)
  protected readonly cliTokenService!: PamCliTokenService;

  @inject(PAMCategoryCacheService)
  protected readonly categoryCache!: PAMCategoryCacheService;

  @inject(PamUsersRepo)
  protected readonly pamUsersRepo!: PamUsersRepo;

  @inject(PamPermissionService)
  protected readonly permissionService!: PamPermissionService;

  @inject(PamTeamService)
  protected readonly teamService!: PamTeamService;

  @inject(PamTeamMembersRepo)
  protected readonly teamMembersRepo!: PamTeamMembersRepo;

  @inject(PamCiUserResolver)
  protected readonly ciUserResolver!: PamCiUserResolver;

  @inject(PamEnvAccessLogsRepo)
  protected readonly envAccessLogsRepo!: PamEnvAccessLogsRepo;

  @inject(I.Logger)
  protected readonly logger!: LoggerInterface;

  /**
   * resolve 密封注册表（alg → 实现）。测试可直接改写 `resolveSealRegistry`。
   */
  protected resolveSealRegistry: PamResolveSealRegistry =
    PamResolveSealRegistry.createDefault();

  /** Coalesce identical in-flight searches (real-time; not a result cache). */
  private readonly searchInflight = new Map<
    string,
    Promise<ResourceSearchResult<SearchPAMProject>>
  >();

  /** Request-scoped project access rows (slug and uuid). */
  private readonly projectAccessByRef = new Map<
    string,
    Promise<Pick<
      PAMProjectRaw,
      'id' | 'slug' | 'is_public' | 'owner_id' | 'team_id'
    > | null>
  >();

  /** Request-scoped `${userId}:${projectUuid}` → org role. */
  private readonly accessRoleByUserProject = new Map<
    string,
    Promise<PAMProjectAccessRole>
  >();

  /** Request-scoped `${projectRef}:${permissionKey}` → permission check. */
  private readonly orgPermissionChecks = new Map<
    string,
    Promise<{ userId: string; role: PAMProjectAccessRole }>
  >();

  protected secretEncryption: PAMEnvSecretEncryption | null = null;

  protected async attachSearchAccess(
    user: { id: string } | null | undefined,
    result: ResourceSearchResult<SearchPAMProject>
  ): Promise<ResourceSearchResult<SearchPAMProject>> {
    await this.permissionService.ensureLoaded();
    if (!user?.id || !result.items?.length) {
      return result;
    }

    const projectIds = result.items.map((item) => item.id);
    const teamLookup = await this.teamMembersRepo.listActiveRolesForProjects(
      user.id,
      projectIds
    );

    const items = result.items.map((item) => {
      let role: PAMProjectAccessRole = 'none';
      const isProjectOwner = !!(item.owner_id && user.id === item.owner_id);
      if (isProjectOwner) {
        role = 'owner';
      } else if (teamLookup.projectIdsWithTeam.has(item.id)) {
        role = teamLookup.roleByProject.get(item.id) ?? 'none';
      }
      return Object.assign({}, item, projectAccessFlags(role, isProjectOwner));
    });

    return Object.assign({}, result, { items });
  }

  /**
   * Resolves effective project role for a user.
   * Owner, else active team membership when project.team_id is set.
   */
  protected async resolveAccessRole(
    projectId: string,
    userId: string,
    ownerId?: string | null,
    teamId?: string | null
  ): Promise<PAMProjectAccessRole> {
    const cacheKey = `${userId}:${projectId}`;
    const cached = this.accessRoleByUserProject.get(cacheKey);
    if (cached) {
      return cached;
    }

    const pending = this.computeAccessRole(
      projectId,
      userId,
      ownerId,
      teamId,
      cacheKey
    );
    this.accessRoleByUserProject.set(cacheKey, pending);
    return pending;
  }

  protected async loadProjectAccess(
    idOrSlug: string
  ): Promise<Pick<
    PAMProjectRaw,
    'id' | 'slug' | 'is_public' | 'owner_id' | 'team_id'
  > | null> {
    const existing = this.projectAccessByRef.get(idOrSlug);
    if (existing) {
      return existing;
    }

    const pending = this.projectRepo
      .getProjectAccessAdmin(idOrSlug)
      .then((row) => {
        if (row) {
          this.projectAccessByRef.set(row.id, Promise.resolve(row));
          if (row.slug) {
            this.projectAccessByRef.set(row.slug, Promise.resolve(row));
          }
        }
        return row;
      });
    this.projectAccessByRef.set(idOrSlug, pending);
    return pending;
  }

  protected async computeAccessRole(
    projectId: string,
    userId: string,
    ownerId: string | null | undefined,
    teamId: string | null | undefined,
    cacheKey: string
  ): Promise<PAMProjectAccessRole> {
    let resolvedTeamId = teamId;
    let resolvedOwnerId = ownerId ?? null;
    let resolvedProjectId = projectId;

    if (resolvedTeamId === undefined || resolvedOwnerId == null) {
      const access = await this.loadProjectAccess(projectId);
      if (!access) {
        return 'none';
      }
      resolvedProjectId = access.id;
      if (resolvedTeamId === undefined) {
        resolvedTeamId = access.team_id ?? null;
      }
      if (resolvedOwnerId == null) {
        resolvedOwnerId = access.owner_id ?? null;
      }
      const uuidKey = `${userId}:${access.id}`;
      const inflight = this.accessRoleByUserProject.get(cacheKey);
      if (inflight && uuidKey !== cacheKey) {
        this.accessRoleByUserProject.set(uuidKey, inflight);
      }
    }

    if (!resolvedTeamId && resolvedOwnerId) {
      const personal =
        await this.teamService.ensurePersonalTeam(resolvedOwnerId);
      await this.projectRepo.setProjectTeamIdAdmin(
        resolvedProjectId,
        personal.id
      );
      resolvedTeamId = personal.id;
      this.projectAccessByRef.delete(resolvedProjectId);
      this.projectAccessByRef.delete(projectId);
    }

    if (resolvedOwnerId && userId === resolvedOwnerId) {
      return 'owner';
    }

    if (resolvedTeamId) {
      const teamRole = await this.teamMembersRepo.getActiveRole(
        resolvedTeamId,
        userId
      );
      if (teamRole) {
        return teamRole;
      }
    }

    return 'none';
  }

  /**
   * Ensures the current user has an institution (project) permission key.
   * Used by RequirePermissionPlugin and service methods.
   */
  public async assertOrgPermission(
    projectId: string,
    permissionKey: string
  ): Promise<{ userId: string; role: PAMProjectAccessRole }> {
    const cacheKey = `${projectId}:${permissionKey}`;
    let pending = this.orgPermissionChecks.get(cacheKey);
    if (!pending) {
      pending = this.checkOrgPermission(projectId, permissionKey);
      this.orgPermissionChecks.set(cacheKey, pending);
    }
    return pending;
  }

  protected async checkOrgPermission(
    projectId: string,
    permissionKey: string
  ): Promise<{ userId: string; role: PAMProjectAccessRole }> {
    const accessPending = this.loadProjectAccess(projectId);
    // Avoid an unhandled rejection when the user check throws first.
    accessPending.catch(() => undefined);
    const [, sessionUser] = await Promise.all([
      this.permissionService.ensureLoaded(),
      this.userService.getSessionUser()
    ]);
    const user = sessionUser ?? (await this.userService.getUser(true));
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const access = await accessPending;
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const role = await this.resolveAccessRole(
      access.id,
      user.id,
      access.owner_id,
      access.team_id
    );

    if (!hasOrgPermission(role, permissionKey)) {
      throw new ExecutorError(API_PERMISSION_DENIED);
    }

    return { userId: user.id, role };
  }

  /**
   * Ensures the current user is the project owner (`owner_id`).
   *
   * @param projectId - Project id
   * @throws When the user is not the owner
   */
  protected async assertProjectOwner(projectId: string): Promise<void> {
    const currentUser = await this.userService.getUser(true);
    if (!currentUser) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }
    const access = await this.loadProjectAccess(projectId);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }
    if (access.owner_id !== currentUser.id) {
      throw new ExecutorError(API_PAM_DELETE_OWNER_ONLY);
    }
  }

  protected buildSearchInflightKey(
    userId: string | undefined,
    params: ResourceSearchParams
  ): string {
    return JSON.stringify({
      userId: userId ?? null,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 10,
      keyword: (params.keyword || '').trim(),
      filters: params.filters ?? null,
      sort: params.sort ?? null
    });
  }

  /**
   * Lazy AES helper for sensitive env values at rest.
   *
   * @returns Shared {@link PAMEnvSecretEncryption} instance
   */
  protected getSecretEncryption(): PAMEnvSecretEncryption {
    if (!this.secretEncryption) {
      this.secretEncryption = new PAMEnvSecretEncryption(
        this.serverConfig.pamEnvSecretKey
      );
    }
    return this.secretEncryption;
  }

  /**
   * Encrypts sensitive variable values on environments about to be persisted.
   *
   * @param environments - Environments after merge / validation
   * @returns Environments with sensitive values encrypted
   */
  protected encryptEnvironmentsForStorage<
    T extends { variables?: PAMVariable[] }
  >(environments: T[] | undefined): T[] | undefined {
    if (!environments) {
      return environments;
    }

    const encryption = this.getSecretEncryption();
    return environments.map(
      (env: T): T => ({
        ...env,
        variables:
          env.variables === undefined
            ? env.variables
            : encryption.encryptSensitiveVariables(
                PAMEnvVariableNormalizeUtil.normalizeVariables(env.variables)
              )
      })
    );
  }

  /**
   * Redacts sensitive values before returning project detail.
   *
   * @param detail - Project detail that may include environments
   * @returns Detail safe for API responses
   */
  protected redactProjectDetail(detail: PAMProjectDetail): PAMProjectDetail {
    const environments = detail[PAMProjectEnvKey];
    if (!environments) {
      return detail;
    }

    return {
      ...detail,
      [PAMProjectEnvKey]:
        PAMEnvVariableRedactUtil.redactEnvironments(environments)
    };
  }

  /**
   * Rejects sensitive variables that still have an empty value after merge.
   *
   * @param environments - Environments about to be persisted
   * @throws ExecutorError when a sensitive value is missing
   */
  protected assertSensitiveValuesPresent(
    environments: { name: string; variables?: PAMVariable[] }[] | undefined
  ): void {
    for (const env of environments || []) {
      for (const variable of env.variables || []) {
        if (variable.sensitive && variable.value.trim() === '') {
          throw new ExecutorError(
            API_PAM_VARIABLE_VALUE_REQUIRED,
            `Sensitive variable "${variable.key}" in environment "${env.name}" requires a value`
          );
        }
      }
    }
  }

  /**
   * Merges request environment variables with stored ones.
   *
   * @param projectId - Project id
   * @param requestEnvs - Environments from the update request
   * @returns Environments with secrets preserved where requested
   */
  /**
   * 受保护环境的变量只允许有导出权限的成员修改。
   *
   * @param role - 当前用户在项目上的角色
   * @param isProtected - 环境是否受保护
   */
  protected assertCanWriteProtectedEnvironment(
    role: PAMProjectAccessRole,
    isProtected: boolean | null | undefined
  ): void {
    if (
      isProtected === true &&
      !hasOrgPermission(role, PermissionKey.pam_environments_export)
    ) {
      throw new ExecutorError(API_PAM_ENV_PROTECTED);
    }
  }

  protected async mergeRequestEnvironments(
    projectId: string,
    requestEnvs: NonNullable<PAMProjectUpdate['environments']>,
    role: PAMProjectAccessRole
  ): Promise<NonNullable<PAMProjectUpdate['environments']>> {
    const existingEnvs = await this.projectRepo.getEnvironmentsByProjectId(
      projectId,
      { withVariables: true }
    );
    const existingById = new Map(
      existingEnvs.map((env) => [env.id, env] as const)
    );

    return requestEnvs.map((env) => {
      if (env.variables === undefined) {
        return env;
      }

      const previous = env.id ? existingById.get(env.id) : undefined;
      this.assertCanWriteProtectedEnvironment(role, previous?.is_protected);
      const merged = PAMEnvVariableMergeUtil.mergeVariables(
        previous?.variables,
        env.variables,
        previous
          ? this.getSecretEncryption().sensitivePlaceholder(previous.id)
          : undefined
      );

      return {
        ...env,
        variables: merged
      };
    });
  }

  /**
   * @override
   */
  public async searchProjects(
    params: ResourceSearchParams
  ): Promise<ResourceSearchResult<SearchPAMProject>> {
    const user = await this.userService.getSessionUser();
    const userId = user?.id;
    const inflightKey = this.buildSearchInflightKey(userId, params);
    const pending = this.searchInflight.get(inflightKey);
    if (pending) {
      return pending;
    }

    const promise = this.projectRepo
      .searchProjects({
        ...params,
        user_id: userId
      })
      .then((result) => this.attachSearchAccess(user, result))
      .finally(() => {
        this.searchInflight.delete(inflightKey);
      });

    this.searchInflight.set(inflightKey, promise);
    return promise;
  }

  /**
   * @override
   */
  public async listCategories(): Promise<string[]> {
    const user = await this.userService.getSessionUser();
    const userId = user?.id;
    const cached = await this.categoryCache.get(userId);
    if (cached) {
      return cached;
    }

    const teamIds = userId
      ? await this.teamMembersRepo.listActiveTeamIdsForUser(userId)
      : [];
    const teamProjectIds = userId
      ? await this.projectRepo.listIdsByTeamIdsAdmin(teamIds)
      : [];
    const categories = await this.projectRepo.listDistinctCategories(
      userId,
      teamProjectIds
    );
    await this.categoryCache.set(userId, categories);
    return categories;
  }

  /**
   * @override
   */
  public async fetchSiteLogo(siteUrl: string): Promise<FetchedSiteLogo | null> {
    const trimmed = siteUrl.trim();
    if (!trimmed || !parsePAMSiteUrl(trimmed)) {
      throw new ExecutorError(API_PAM_SITE_URL_INVALID);
    }
    return fetchSiteLogoForUrl(trimmed);
  }

  /**
   * @override
   */
  public async getProjectDetail(
    params: ProjectDetailParams
  ): Promise<PAMProjectDetail | null> {
    await this.permissionService.ensureLoaded();
    const { id: idOrSlug, withEnvironments } = params;

    const [user, rawDetail] = await Promise.all([
      this.userService.getUser(),
      withEnvironments
        ? this.projectRepo.getProjectDetailWithEnvironmentsAdmin(idOrSlug)
        : this.projectRepo.getProjectDetailAdmin(idOrSlug)
    ]);

    const detail: PAMProjectDetail | null = rawDetail
      ? withEnvironments
        ? this.redactProjectDetail(rawDetail as PAMProjectDetail)
        : (rawDetail as PAMProjectDetail)
      : null;

    if (!detail) {
      return null;
    }

    const role = user
      ? await this.resolveAccessRole(
          detail.id,
          user.id,
          detail.owner_id,
          detail.team_id
        )
      : ('none' as const);

    if (role === 'none' && detail.is_public !== PAMPublicType.public) {
      return null;
    }

    return Object.assign(
      {},
      detail,
      projectAccessFlags(role, !!(user && user.id === detail.owner_id))
    );
  }

  /**
   * Resolves a project UUID from a path/API id-or-slug segment.
   */
  protected async resolveProjectId(idOrSlug: string): Promise<string | null> {
    const asUuid = uuidSchema.safeParse(idOrSlug);
    if (asUuid.success) {
      const byId = await this.projectRepo.getProjectByIdAdmin(asUuid.data);
      return byId?.id ?? null;
    }

    const bySlug = await this.projectRepo.getProjectWithSlugAdmin(idOrSlug);
    return bySlug?.id ?? null;
  }

  /**
   * 校验项目环境名称的唯一性（含修改、新增、互换场景）
   * @param existingEnvs 数据库中现有的环境列表 [{ id, name }]
   * @param requestEnvs  请求中的环境列表（PAMEnvWriteable[]）
   * @throws ExecutorError 当存在名称冲突时
   */
  private validateEnvironmentNames(
    existingEnvs: { id: string; name: string }[],
    requestEnvs: { id?: string; name: string }[]
  ): void {
    const idToName = new Map(existingEnvs.map((e) => [e.id, e.name]));
    const allExistingNames = new Set(idToName.values());

    // 1. 检查请求内部重复名称
    const nameCount = new Map<string, number>();
    for (const env of requestEnvs) {
      if (!env.name) continue;
      nameCount.set(env.name, (nameCount.get(env.name) || 0) + 1);
    }
    for (const [name, count] of nameCount) {
      if (count > 1) {
        throw new ExecutorError(
          API_PAM_ENV_NAME_EXISTS,
          `Duplicate environment name "${name}" in request`
        );
      }
    }

    // 2. 构建占用名称集合并释放所有被修改环境的旧名称（无条件）
    const occupied = new Set(allExistingNames);
    for (const env of requestEnvs) {
      if (env.id && idToName.has(env.id)) {
        const oldName = idToName.get(env.id)!;
        occupied.delete(oldName); // 关键：无论是否改名都释放
      }
    }

    // 3. 校验新名称是否与占用集合冲突
    for (const env of requestEnvs) {
      if (env.name && occupied.has(env.name)) {
        throw new ExecutorError(
          API_PAM_ENV_NAME_EXISTS,
          `Environment name "${env.name}" already exists in this project`
        );
      }
    }

    // 4. 校验修改的环境 id 必须存在
    for (const env of requestEnvs) {
      if (env.id && !idToName.has(env.id)) {
        throw new ExecutorError(
          API_PAM_ENV_ID_NOT_EXISTS,
          `Environment ID ${env.id} not exists in this project`
        );
      }
    }
  }

  /**
   * Validates environment variable keys are unique within each environment.
   *
   * @param environments - Environments from create/update
   * @throws ExecutorError when keys collide
   */
  private validateVariableKeys(
    environments: { name: string; variables?: PAMVariable[] }[] | undefined
  ): void {
    for (const env of environments || []) {
      if (env.variables && env.variables.length > 0) {
        const keys = env.variables.map((v) => v.key);
        if (new Set(keys).size !== keys.length) {
          throw new ExecutorError(
            API_PAM_VARIABLE_KEY_DUPLICATE,
            `Duplicate variable keys in environment "${env.name}"`
          );
        }
      }
      // Runs after merge: this env's own placeholder is already swapped back
      // to the stored value, so any placeholder left is foreign or unresolved.
      for (const variable of env.variables || []) {
        if (PAMEnvSensitivePlaceholderUtil.isPlaceholder(variable.value)) {
          throw new ExecutorError(
            API_PAM_VARIABLE_PLACEHOLDER_INVALID,
            `Variable "${variable.key}" in environment "${env.name}" is a sensitive placeholder`
          );
        }
      }
    }
  }

  /**
   * @override
   */
  public async updateProject(
    params: PAMProjectUpdate,
    extra?: { useRPC?: boolean }
  ): Promise<PAMProjectDetail> {
    const { id } = params;
    const { role, userId } = await this.assertOrgPermission(
      id,
      PermissionKey.pam_project_edit
    );

    // --- 补充 slug 唯一性校验 ---
    if (params.slug) {
      const existing = await this.projectRepo.getProjectWithSlugAdmin(
        params.slug
      );
      if (existing && existing.id !== id) {
        throw new ExecutorError(API_PAM_SLUG_EXISTS, { slug: params.slug });
      }
    }

    let nextParams = params;

    // --- 环境校验 ---
    if (Array.isArray(params.environments) && params.environments.length > 0) {
      // 获取现有环境（仅需 id 和 name）
      const existingEnvs =
        await this.projectRepo.getEnvIdAndNamesByProjectIdAdmin(id);
      this.validateEnvironmentNames(existingEnvs, params.environments);

      const mergedEnvironments = await this.mergeRequestEnvironments(
        id,
        params.environments,
        role
      );
      this.validateVariableKeys(mergedEnvironments);
      this.assertSensitiveValuesPresent(mergedEnvironments);
      nextParams = {
        ...params,
        environments: this.encryptEnvironmentsForStorage(mergedEnvironments)
      };
    }

    const detail = extra?.useRPC
      ? await this.projectRepo.rpc_updateProject(id, nextParams)
      : await this.projectRepo.updateProject(id, nextParams);

    await this.categoryCache.invalidateAll();

    return Object.assign(
      {},
      this.redactProjectDetail(detail),
      projectAccessFlags(role, userId === detail.owner_id)
    );
  }

  /**
   * @override
   */
  public async createProject(
    params: PAMProjectCreate,
    options?: {
      allowEmptySensitive?: boolean;
      createSource?: PAMCreateSource;
    }
  ): Promise<PAMProjectDetail> {
    const { slug, [PAMProjectEnvKey]: envs } = params;
    // slug 不能重复
    const pamWithSlug = await this.projectRepo.hasProjectWithSlug(slug);

    if (pamWithSlug) {
      throw new ExecutorError(API_PAM_SLUG_EXISTS, { slug });
    }

    // env 不能重复
    // FIXME: scheam 可能已经验证
    if (Array.isArray(envs)) {
      const len = envs.length;
      const names = new Set(envs.map(({ name }) => name));
      if (names.size !== len) {
        throw new ExecutorError(API_PAM_ENV_NAME_EXISTS, { names });
      }
    }

    this.validateVariableKeys(envs);
    const normalizedEnvs = envs?.map((env) => ({
      ...env,
      variables: PAMEnvVariableNormalizeUtil.normalizeVariables(env.variables)
    }));
    if (!options?.allowEmptySensitive) {
      this.assertSensitiveValuesPresent(normalizedEnvs);
    }

    const user = await this.userService.getUser(true);
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }
    const create_source = await this.resolveCreateSource(options?.createSource);
    const personalTeam = await this.teamService.ensurePersonalTeam(user.id);

    let teamId = personalTeam.id;
    const requestedTeamId = params.team_id?.trim();
    if (requestedTeamId) {
      await this.teamService.assertMemberCanAttach(requestedTeamId);
      teamId = requestedTeamId;
    }

    const { team_id: _ignoredTeamId, ...createFields } = params;

    // Admin write: CLI bearer auth has no Supabase RLS session (auth.uid()).
    // Ownership is enforced by setting owner_id from the authenticated user.
    const detail = await this.projectRepo.createProjectAdmin({
      ...createFields,
      [PAMProjectEnvKey]: this.encryptEnvironmentsForStorage(normalizedEnvs),
      owner_id: user.id,
      create_source,
      team_id: teamId
    });

    await this.categoryCache.invalidateAll();

    return Object.assign(
      {},
      this.redactProjectDetail(detail),
      projectAccessFlags('owner', true)
    );
  }

  /**
   * Resolves create_source: explicit override, else CLI bearer → 1, else web → 0.
   *
   * @param explicit - Optional caller-forced source (e.g. fork → 2)
   */
  protected async resolveCreateSource(
    explicit?: PAMCreateSource
  ): Promise<PAMCreateSource> {
    if (explicit !== undefined) {
      return explicit;
    }

    const authorization = (await headers()).get('authorization');
    if (!authorization?.toLowerCase().startsWith('bearer ')) {
      return PAMCreateSourceType.web;
    }

    const token = authorization.slice('bearer '.length).trim();
    if (!token) {
      return PAMCreateSourceType.web;
    }

    const session = await this.cliTokenService.verifyToken(token);
    return session?.userId ? PAMCreateSourceType.cli : PAMCreateSourceType.web;
  }

  /**
   * @override
   */
  public async forkProject(
    sourceId: string,
    options?: PAMProjectFork
  ): Promise<PAMProjectDetail> {
    const user = await this.userService.getUser(true);
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const resolvedId = await this.resolveProjectId(sourceId);
    if (!resolvedId) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const source =
      await this.projectRepo.getProjectWithEnvironmentsAdmin(resolvedId);
    if (!source) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    if (source.owner_id === user.id) {
      throw new ExecutorError(API_PAM_FORK_OWN_PROJECT);
    }
    if (source.is_public !== PAMPublicType.public) {
      throw new ExecutorError(API_PAM_FORK_NOT_PUBLIC);
    }

    const preferredSlug =
      options?.slug?.trim() || PAMProjectForkUtil.defaultSlug(source.slug);
    const slug = await this.resolveAvailableForkSlug(preferredSlug);
    const name =
      options?.name?.trim() || PAMProjectForkUtil.defaultName(source.name);

    const createPayload = PAMProjectForkUtil.buildCreatePayload(source, {
      slug,
      name
    });

    return this.createProject(createPayload, {
      allowEmptySensitive: true,
      createSource: PAMCreateSourceType.fork
    });
  }

  /**
   * Picks the first unused slug from fork candidates.
   *
   * @param preferredSlug - Preferred slug
   * @returns Available slug
   * @throws When every candidate is taken
   */
  protected async resolveAvailableForkSlug(
    preferredSlug: string
  ): Promise<string> {
    const candidates = PAMProjectForkUtil.slugCandidates(preferredSlug);
    for (const candidate of candidates) {
      const exists = await this.projectRepo.hasProjectWithSlug(candidate);
      if (!exists) {
        return candidate;
      }
    }

    throw new ExecutorError(API_PAM_SLUG_EXISTS, { slug: preferredSlug });
  }

  /**
   * @override
   */
  public async deleteProject(id: string): Promise<void> {
    const currentUser = await this.userService.getUser(true);
    if (!currentUser) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const access = await this.loadProjectAccess(id);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }
    if (access.owner_id !== currentUser.id) {
      throw new ExecutorError(API_PAM_DELETE_OWNER_ONLY);
    }

    await this.assertOrgPermission(id, PermissionKey.pam_project_delete);

    await this.projectRepo.deleteProjectAdmin(id);
    await this.categoryCache.invalidateAll();
  }

  /**
   * @override
   */
  public async transferProject(
    id: string,
    params: PAMProjectTransfer
  ): Promise<void> {
    const currentUser = await this.userService.getUser(true);
    if (!currentUser) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const access = await this.loadProjectAccess(id);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }
    if (access.owner_id !== currentUser.id) {
      throw new ExecutorError(API_PAM_TRANSFER_OWNER_ONLY);
    }

    await this.assertOrgPermission(id, PermissionKey.pam_project_transfer);

    const newOwnerId = await this.resolveTransferTargetUserId(params);
    if (newOwnerId === currentUser.id) {
      throw new ExecutorError(API_PAM_TRANSFER_TO_SELF);
    }

    await this.projectRepo.transferProjectOwnerAdmin(id, newOwnerId);
    const personalTeam = await this.teamService.ensurePersonalTeam(newOwnerId);
    await this.projectRepo.setProjectTeamIdAdmin(id, personalTeam.id);
    await this.categoryCache.invalidateAll();
  }

  /**
   * Lists Auth users for the transfer recipient picker.
   *
   * Uses cookie session (no Supabase refresh) + short TTL KV cache.
   *
   * @override
   * @param query - Optional email filter
   */
  public async searchUsersForTransfer(
    query?: string
  ): Promise<PAMAuthUserSummary[]> {
    const user =
      (await this.userService.getSessionUser()) ??
      (await this.userService.getUser(true));
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const normalizedQuery = query?.trim().toLowerCase() || '';
    const cacheKey = `pam:auth-users:search:${user.id}:${normalizedQuery}`;
    const cached = await this.kv.getItem<PAMAuthUserSummary[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const rows = await this.projectRepo.searchAuthUsers({
      query: normalizedQuery,
      excludeUserId: user.id,
      limit: AUTH_USERS_SEARCH_LIMIT,
      offset: 0
    });

    const ciUserIds = await this.ciUserResolver.resolveCiUserIds(
      rows.map((row) => row.id)
    );
    const enriched: PAMAuthUserSummary[] = [];
    for (const row of rows) {
      if (ciUserIds.has(row.id)) {
        continue;
      }
      const pam = await this.pamUsersRepo.findById(row.id);
      enriched.push({
        id: row.id,
        email: toBusinessEmail(pam?.email ?? row.email) ?? '',
        phone: pam?.phone ?? null,
        display_name: pam?.display_name ?? null
      });
    }

    await this.kv.setItem(cacheKey, enriched, {
      ttlMs: AUTH_USERS_SEARCH_CACHE_TTL_MS
    });
    return enriched;
  }

  /**
   * Captures the project primary URL once, stores it in Storage, updates cover.
   *
   * @override
   * @param id - Project id
   * @returns Updated project detail
   */
  public async refreshPreviewImage(id: string): Promise<PAMProjectDetail> {
    const { userId, role } = await this.assertOrgPermission(
      id,
      PermissionKey.pam_project_preview_write
    );

    const detail = await this.projectRepo.getProjectWithEnvironmentsAdmin(id);
    if (!detail) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const captureUrl = resolveProjectCaptureUrl({
      environments: detail.environments,
      repoUrl: detail.repo_url
    });
    if (!captureUrl || !/^https?:\/\//i.test(captureUrl)) {
      throw new ExecutorError(API_PAM_PREVIEW_URL_MISSING);
    }

    let shot: { bytes: Uint8Array; contentType: string };
    try {
      const screenshotTemplate = await this.siteSettings.getString(
        PAM_SITE_SETTING_KEYS.STORAGE_SCREENSHOT_URL_TEMPLATE
      );
      shot = await capturePageScreenshot(captureUrl, screenshotTemplate);
    } catch (error) {
      throw new ExecutorError(API_PAM_PREVIEW_CAPTURE_FAILED, { cause: error });
    }

    const previewBucket = await this.siteSettings.getString(
      PAM_SITE_SETTING_KEYS.STORAGE_PREVIEW_BUCKET
    );
    const publicUrl = await this.projectRepo.uploadProjectPreviewImage({
      projectId: id,
      bytes: shot.bytes,
      contentType: shot.contentType,
      bucket: previewBucket || this.serverConfig.pamPreviewBucket
    });

    const updated = await this.projectRepo.updateProject(id, {
      preview_image_url: publicUrl
    });

    await this.categoryCache.invalidateAll();

    return Object.assign({}, this.redactProjectDetail(updated), {
      ...projectAccessFlags(role, userId === updated.owner_id)
    });
  }

  /**
   * Resolves transfer recipient from email (Auth Admin) or explicit user id.
   */
  protected async resolveTransferTargetUserId(
    params: PAMProjectTransfer
  ): Promise<string> {
    const userId = params.user_id?.trim() || '';
    if (userId) {
      const id = uuidSchema.parse(userId);
      const exists = await this.projectRepo.authUserExistsById(id);
      if (!exists) {
        throw new ExecutorError(API_PAM_TRANSFER_USER_NOT_FOUND);
      }
      return id;
    }

    const email = params.email?.trim().toLowerCase() || '';
    if (!email) {
      throw new ExecutorError(API_PAM_TRANSFER_USER_NOT_FOUND);
    }

    const foundId = await this.projectRepo.findAuthUserIdByEmail(email);
    if (!foundId) {
      throw new ExecutorError(API_PAM_TRANSFER_USER_NOT_FOUND);
    }
    return foundId;
  }

  /**
   * Assigns ids to variables that omit them.
   *
   * @param variables - Variables to prepare for storage
   * @returns Variables with stable ids
   */
  protected ensureVariableIds(variables: PAMVariable[]): PAMVariable[] {
    return variables.map(
      (variable: PAMVariable): PAMVariable => ({
        ...variable,
        id: variable.id || uuid()
      })
    );
  }

  /**
   * Redacts sensitive values on a single environment response.
   *
   * @param environment - Environment loaded from storage
   * @returns Environment safe for API responses
   */
  protected redactEnvironment(environment: PAMEnvWriteable): PAMEnvWriteable {
    return {
      ...environment,
      variables: PAMEnvVariableRedactUtil.redactVariables(environment.variables)
    };
  }

  /**
   * @override
   */
  public async updateProjectBasics(
    params: Omit<PAMProjectUpdate, 'environments'>
  ): Promise<PAMProjectDetail> {
    return this.updateProject({
      ...params,
      [PAMProjectEnvKey]: undefined
    });
  }

  /**
   * @override
   */
  public async listEnvironments(projectId: string): Promise<PAMEnvWriteable[]> {
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_read
    );

    // Metadata only — variables load via getEnvironment when selected.
    const envs = await this.projectRepo.getEnvironmentsByProjectId(projectId);
    const counts = await this.projectRepo.countVariablesByEnvironmentIds(
      envs.map((env) => env.id)
    );
    return envs.map((env) => ({
      ...env,
      variableCount: counts.get(env.id) ?? 0
    }));
  }

  /**
   * One environment with redacted variables (web lazy load).
   *
   * @override
   */
  public async getEnvironment(
    projectId: string,
    envId: string
  ): Promise<PAMEnvWriteable> {
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_read
    );

    const existing = await this.projectRepo.getEnvironmentByIdAdmin(
      projectId,
      envId
    );
    if (!existing) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    return this.redactEnvironment(existing as PAMEnvWriteable);
  }

  /**
   * @override
   */
  public async createEnvironment(
    projectId: string,
    params: PAMEnvCreate
  ): Promise<PAMEnvWriteable> {
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_create
    );

    // Admin read/write: CLI bearer auth has no Supabase RLS session.
    const existingEnvs =
      await this.projectRepo.getEnvIdAndNamesByProjectIdAdmin(projectId);
    this.validateEnvironmentNames(existingEnvs, [{ name: params.name }]);

    const normalizedVariables = this.ensureVariableIds(
      PAMEnvVariableNormalizeUtil.normalizeVariables(params.variables)
    );
    this.validateVariableKeys([
      { name: params.name, variables: normalizedVariables }
    ]);
    this.assertSensitiveValuesPresent([
      { name: params.name, variables: normalizedVariables }
    ]);

    const encryptedVariables =
      this.getSecretEncryption().encryptSensitiveVariables(normalizedVariables);

    const created = await this.projectRepo.createEnvironmentAdmin(projectId, {
      name: params.name,
      url: params.url,
      variables: encryptedVariables
    });

    return this.redactEnvironment(created);
  }

  /**
   * @override
   */
  public async deleteEnvironment(
    projectId: string,
    envId: string
  ): Promise<void> {
    // Deleting an environment affects all collaborators — admin+ only.
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_delete
    );

    // Admin read/write: CLI bearer auth has no Supabase RLS session.
    await this.projectRepo.deleteEnvironmentAdmin(projectId, envId);
  }

  /**
   * @override
   */
  public async replaceEnvironmentVariables(
    projectId: string,
    envId: string,
    params: PAMEnvReplaceVariables
  ): Promise<PAMEnvWriteable> {
    const { role } = await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_variables_write
    );

    // Admin read/write: CLI bearer auth has no Supabase RLS session.
    const existing = await this.projectRepo.getEnvironmentByIdAdmin(
      projectId,
      envId
    );
    if (!existing) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }
    this.assertCanWriteProtectedEnvironment(role, existing.is_protected);

    const placeholder = this.getSecretEncryption().sensitivePlaceholder(
      existing.id
    );

    // Full replace (CLI push): merge against stored list then rewrite all rows.
    if (params.variables !== undefined) {
      const merged = this.ensureVariableIds(
        PAMEnvVariableMergeUtil.mergeVariables(
          existing.variables,
          params.variables,
          placeholder
        )
      );

      this.validateVariableKeys([{ name: existing.name, variables: merged }]);
      this.assertSensitiveValuesPresent([
        { name: existing.name, variables: merged }
      ]);

      const encrypted =
        this.getSecretEncryption().encryptSensitiveVariables(merged);

      const updated = await this.projectRepo.updateEnvironmentVariablesAdmin(
        projectId,
        envId,
        encrypted
      );
      return this.redactEnvironment(updated);
    }

    // Patch (web): only upsert / delete changed rows.
    const deleteIds = params.deleteIds ?? [];
    const upsertRaw = params.upsert ?? [];
    const existingById = new Map(
      (existing.variables ?? [])
        .filter((item) => item.id)
        .map((item) => [item.id!, item])
    );

    const upsertMerged = this.ensureVariableIds(
      upsertRaw.map((incoming) => {
        const previous = incoming.id
          ? existingById.get(incoming.id)
          : undefined;
        const [merged] = PAMEnvVariableMergeUtil.mergeVariables(
          previous ? [previous] : [],
          [incoming],
          placeholder
        );
        return merged!;
      })
    );

    this.validateVariableKeys([
      { name: existing.name, variables: upsertMerged }
    ]);
    this.assertSensitiveValuesPresent([
      { name: existing.name, variables: upsertMerged }
    ]);

    const encryptedUpsert =
      this.getSecretEncryption().encryptSensitiveVariables(upsertMerged);

    await this.projectRepo.patchEnvironmentVariableRowsAdmin(envId, {
      upsert: encryptedUpsert,
      deleteIds
    });

    const refreshed = await this.projectRepo.getEnvironmentByIdAdmin(
      projectId,
      envId
    );
    if (!refreshed) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }
    return this.redactEnvironment(refreshed as PAMEnvWriteable);
  }

  /**
   * @override
   */
  public async resolveEnvironment(
    projectId: string,
    envId: string,
    params: PAMEnvResolve,
    context: PAMEnvAccessContext
  ): Promise<{ seal: PAMEnvResolveSealEnvelope }> {
    const { userId, role } = await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_inject
    );
    const access = await this.loadProjectAccess(projectId);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const owned = await this.projectRepo.getEnvironmentForExport(
      access.id,
      envId
    );
    if (!owned) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const variables = await this.decryptForInjection(
      { userId, role, projectId: access.id },
      owned.environment,
      params,
      context
    );
    return { seal: this.sealResolvedVariables(variables, params) };
  }

  /**
   * @override
   */
  public async resolveEnvironmentByName(
    projectRef: string,
    params: PAMEnvResolveByName,
    context: PAMEnvAccessContext
  ): Promise<PAMEnvResolvedEnvironment> {
    const { userId, role } = await this.assertOrgPermission(
      projectRef,
      PermissionKey.pam_environments_inject
    );
    const access = await this.loadProjectAccess(projectRef);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const environment = await this.projectRepo.getEnvironmentByNameAdmin(
      access.id,
      params.env
    );
    if (!environment) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const variables = await this.decryptForInjection(
      { userId, role, projectId: access.id },
      environment,
      params,
      context
    );
    return {
      projectId: access.id,
      projectSlug: access.slug,
      environmentId: environment.id,
      environmentName: environment.name,
      seal: this.sealResolvedVariables(variables, params)
    };
  }

  /**
   * 将已解密变量封成线上载荷，不返回明文 value。
   *
   * @param variables - 注入用解密结果
   * @param params - 含必填 `seal` offer 的 resolve 请求体
   */
  protected sealResolvedVariables(
    variables: PAMEnvResolvedVariable[],
    params: PAMEnvResolve
  ): PAMEnvResolveSealEnvelope {
    const offer = params.seal;
    if (!offer?.alg?.trim() || !offer.publicKey?.trim()) {
      throw new ExecutorError(API_PAM_ENV_RESOLVE_SEAL_REQUIRED);
    }
    try {
      const plaintext = Buffer.from(JSON.stringify(variables), 'utf8');
      return this.resolveSealRegistry.seal(plaintext, {
        alg: offer.alg,
        publicKey: offer.publicKey
      });
    } catch {
      throw new ExecutorError(API_PAM_ENV_RESOLVE_SEAL_FAILED);
    }
  }

  /**
   * Protected check, key filter, decrypt, and audit for process injection.
   */
  protected async decryptForInjection(
    actor: { userId: string; role: PAMProjectAccessRole; projectId: string },
    environment: {
      id: string;
      name: string;
      variables?: PAMVariable[] | null;
      is_protected?: boolean | null;
    },
    params: PAMEnvResolve,
    context: PAMEnvAccessContext
  ): Promise<PAMEnvResolvedVariable[]> {
    if (
      environment.is_protected === true &&
      !hasOrgPermission(actor.role, PermissionKey.pam_environments_export)
    ) {
      throw new ExecutorError(API_PAM_ENV_PROTECTED);
    }

    const wanted = params.keys?.length ? new Set(params.keys) : null;
    const normalized = PAMEnvVariableNormalizeUtil.normalizeVariables(
      environment.variables
    ).filter((variable) => !wanted || wanted.has(variable.key));
    const decrypted =
      this.getSecretEncryption().decryptSensitiveVariables(normalized);

    await this.writeEnvAccessLog({
      userId: actor.userId,
      projectId: actor.projectId,
      environmentId: environment.id,
      environmentName: environment.name,
      action: 'resolve',
      keyCount: decrypted.length,
      context
    });

    return decrypted.map((variable) => ({
      key: variable.key,
      value: variable.value,
      sensitive: variable.sensitive === true
    }));
  }

  /**
   * @override
   */
  public async updateEnvironmentSettings(
    projectId: string,
    envId: string,
    params: PAMEnvSettings
  ): Promise<PAMEnvWriteable> {
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_export
    );

    const updated = await this.projectRepo.updateEnvironmentSettingsAdmin(
      projectId,
      envId,
      params
    );
    return this.redactEnvironment(updated);
  }

  /**
   * @override
   */
  public async listEnvironmentAccessLogs(
    projectId: string,
    envId: string
  ): Promise<PAMEnvAccessLog[]> {
    await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_export
    );
    // The web UI filters and pages the most recent records client-side.
    return this.envAccessLogsRepo.listByEnvironment(projectId, envId, 200);
  }

  /**
   * Records who read an environment after the response is sent (falls back to
   * awaiting outside a Next request scope). Never fails the request.
   */
  protected async writeEnvAccessLog(
    input: Parameters<PAMService['insertEnvAccessLog']>[0]
  ): Promise<void> {
    try {
      after(() => this.insertEnvAccessLog(input));
    } catch {
      await this.insertEnvAccessLog(input);
    }
  }

  protected async insertEnvAccessLog(input: {
    userId: string;
    projectId: string;
    environmentId: string;
    environmentName: string;
    action: PAMEnvAccessAction;
    keyCount: number;
    context?: PAMEnvAccessContext;
  }): Promise<void> {
    try {
      await this.envAccessLogsRepo.insert({
        userId: input.userId,
        projectId: input.projectId,
        environmentId: input.environmentId,
        environmentName: input.environmentName,
        action: input.action,
        keyCount: input.keyCount,
        client: input.context?.client ?? null,
        ip: input.context?.ip ?? null
      });
    } catch (error) {
      this.logger.error('PAM env access log insert failed', { error });
    }
  }

  /**
   * @override
   */
  public async exportEnvironment(
    projectId: string,
    envId: string,
    context?: PAMEnvAccessContext
  ): Promise<{
    projectId: string;
    projectSlug: string;
    environmentId: string;
    environmentName: string;
    content: string;
    sensitiveKeys: string[];
    sensitivePlaceholder: string;
    variables: Array<{
      key: string;
      value: string;
      sensitive: boolean;
      comments?: string[];
    }>;
  }> {
    const { userId } = await this.assertOrgPermission(
      projectId,
      PermissionKey.pam_environments_export
    );
    const access = await this.loadProjectAccess(projectId);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    const owned = await this.projectRepo.getEnvironmentForExport(
      access.id,
      envId
    );
    if (!owned) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const normalized = PAMEnvVariableNormalizeUtil.normalizeVariables(
      owned.environment.variables
    );
    const sensitiveKeys = normalized
      .filter((variable) => variable.sensitive === true)
      .map((variable) => variable.key);
    // Sensitive values only leave the server via resolve (process injection).
    const sensitivePlaceholder =
      this.getSecretEncryption().sensitivePlaceholder(owned.environment.id);
    const redacted =
      PAMEnvVariableRedactUtil.redactVariables(
        normalized,
        sensitivePlaceholder
      ) ?? [];
    // Defense in depth: never ship a sensitive value that is not the placeholder.
    const safeVariables = redacted.map((variable) => {
      const sensitive = variable.sensitive === true;
      const value =
        sensitive &&
        variable.value !== '' &&
        variable.value !== sensitivePlaceholder
          ? sensitivePlaceholder
          : variable.value;
      return {
        key: variable.key,
        value,
        sensitive,
        ...(variable.comments && variable.comments.length > 0
          ? { comments: [...variable.comments] }
          : {})
      };
    });
    const content = PAMEnvDotenvSerializeUtil.serialize(safeVariables);

    await this.writeEnvAccessLog({
      userId,
      projectId: access.id,
      environmentId: owned.environment.id,
      environmentName: owned.environment.name,
      action: 'export',
      keyCount: safeVariables.length,
      context
    });

    return {
      projectId: access.id,
      projectSlug: owned.projectSlug,
      environmentId: owned.environment.id,
      environmentName: owned.environment.name,
      content,
      sensitiveKeys,
      sensitivePlaceholder,
      variables: safeVariables
    };
  }

  /**
   * 构建部署快照：包装 DEK（响应仅为密文，无业务变量明文）。
   *
   * @override
   * @param projectRef - 项目 slug 或 id
   * @param dekBase64 - 客户端随机 DEK（base64，32 字节）
   */
  public async wrapDeployDek(
    projectRef: string,
    dekBase64: string
  ): Promise<{ wrappedDek: string }> {
    await this.assertOrgPermission(
      projectRef,
      PermissionKey.pam_environments_inject
    );
    const access = await this.loadProjectAccess(projectRef);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }
    const dekBuf = Buffer.from(dekBase64, 'base64');
    if (dekBuf.length !== 32) {
      throw new ExecutorError(API_PAM_DEPLOY_DEK_INVALID);
    }
    const payload = JSON.stringify({
      v: 1,
      projectId: access.id,
      dek: dekBase64
    });
    return { wrappedDek: this.getSecretEncryption().encrypt(payload) };
  }

  /**
   * 运行时解封：解开 wrappedDek，再用客户端 seal offer 封回 DEK。
   *
   * @override
   * @param projectRef - 项目 slug 或 id
   * @param wrappedDek - 快照中的包装 DEK
   * @param sealOffer - 客户端一次性公钥
   */
  public async unwrapDeployDek(
    projectRef: string,
    wrappedDek: string,
    sealOffer: { alg: string; publicKey: string }
  ): Promise<{ seal: PAMEnvResolveSealEnvelope }> {
    await this.assertOrgPermission(
      projectRef,
      PermissionKey.pam_environments_inject
    );
    const access = await this.loadProjectAccess(projectRef);
    if (!access) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }
    if (!sealOffer?.alg?.trim() || !sealOffer.publicKey?.trim()) {
      throw new ExecutorError(API_PAM_ENV_RESOLVE_SEAL_REQUIRED);
    }

    let payload: { v?: number; projectId?: string; dek?: string };
    try {
      payload = JSON.parse(this.getSecretEncryption().decrypt(wrappedDek)) as {
        v?: number;
        projectId?: string;
        dek?: string;
      };
    } catch {
      throw new ExecutorError(API_PAM_DEPLOY_DEK_INVALID);
    }
    if (payload.projectId !== access.id) {
      throw new ExecutorError(API_PAM_DEPLOY_DEK_PROJECT_MISMATCH);
    }
    if (payload.v !== 1 || !payload.dek?.trim()) {
      throw new ExecutorError(API_PAM_DEPLOY_DEK_INVALID);
    }
    const dekBuf = Buffer.from(payload.dek, 'base64');
    if (dekBuf.length !== 32) {
      throw new ExecutorError(API_PAM_DEPLOY_DEK_INVALID);
    }

    try {
      const plaintext = Buffer.from(
        JSON.stringify({ dek: payload.dek }),
        'utf8'
      );
      return {
        seal: this.resolveSealRegistry.seal(plaintext, {
          alg: sealOffer.alg,
          publicKey: sealOffer.publicKey
        })
      };
    } catch {
      throw new ExecutorError(API_PAM_ENV_RESOLVE_SEAL_FAILED);
    }
  }
}
