import { ResourceSearchResult } from '@qlover/corekit-bridge';
import { ExecutorError } from '@qlover/fe-corekit/executor';
import { DeleteStatus, uuidSchema } from '@qlover/next-kit/common';
import {
  BaseRepository,
  FilterTriple,
  Operators,
  RepoInsertGetParams,
  RepoInsertParams,
  RepoSearchParams
} from '@qlover/next-kit/server';
import { isEmpty } from 'lodash-es';
import { v4 as uuid } from 'uuid';
import { inject, injectable } from '@shared/container';
import {
  PAMEnvWriteable,
  PAMEnvRaw,
  PAMEnvTableName,
  PAMEnvVariableTableName,
  PAMVariable
} from '@shared/schemas/PAMEnvironmentSchema';
import { Join } from '@shared/type';
import { PAMEnvVariableNormalizeUtil } from '@shared/utils/PAMEnvVariableNormalizeUtil';
import {
  API_LOGIN_REQUIRED,
  API_PAM_ENV_NOT_FOUND,
  API_PAM_PREVIEW_CAPTURE_FAILED,
  API_PAM_PROJECT_NOT_FOUND
} from '@config/i18n-identifier/api';
import { I } from '@config/ioc-identifiter';
import {
  resolvePamListSortBy,
  resolvePamListSortOrder
} from '@config/pamListSort';
import {
  PAMProjectEnvKey,
  SearchPAMProjectFields,
  PAMProjectTableName,
  SearchPAMRawProject,
  PAMProjectRaw,
  SearchPAMProject,
  PAMProjectDetail,
  PAMUpdateSQLFunctionName,
  PAMSearchProjectsSQLFunctionName,
  PAMProjectUpdate,
  PAMProjectCreate,
  PAMPublicType
} from '@schemas/PAMProjectSchema';
import { isTeamMembershipEffective } from '@schemas/PamTeamSchema';
import { isPamSearchRpcUnavailable } from '@server/utils/postgrestError';
import { PAMSupabaseRepo } from './PAMSupabaseRepo';
import type { LoggerInterface } from '@qlover/logger';

type PamSearchViewType = 'full' | 'compact';

interface PAMProjectSearchParams extends RepoSearchParams<PAMProjectRaw> {
  /**
   * 用户 ID，如果提供id则查询用户相关的(rls)数据，否则查询 public 数据
   */
  user_id?: string;
  /** Structured filters from ResourceSearchParams (e.g. `{ category }`). */
  filters?: unknown;
  /**
   * Response shape: `full` (web cards) or `compact` (CLI one-liners).
   * Also accepted via `filters.view`.
   */
  view?: PamSearchViewType | string;
  /** When set, overrides automatic exact vs planned count selection. */
  exactCount?: boolean;
  /** When false, skip row count (used for page 2+). */
  includeCount?: boolean;
}

type EnvField = keyof PAMEnvWriteable;

/**
 * Reads `category` from ResourceSearchParams.filters (object or ignored).
 *
 * @param filters - Parsed search filters from query string
 * @returns Trimmed category or undefined when not filtering
 */
function resolveCategoryFilter(filters: unknown): string | undefined {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
    return undefined;
  }
  const category = (filters as { category?: unknown }).category;
  if (typeof category !== 'string') {
    return undefined;
  }
  const trimmed = category.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

type VisibilityFilterType = 'public' | 'private';

/**
 * Reads `visibility` from ResourceSearchParams.filters.
 *
 * @param filters - Parsed search filters from query string
 * @returns `public` / `private`, or undefined for default (public + own)
 */
function resolveVisibilityFilter(
  filters: unknown
): VisibilityFilterType | undefined {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
    return undefined;
  }
  const visibility = (filters as { visibility?: unknown }).visibility;
  if (visibility === 'public' || visibility === 'private') {
    return visibility;
  }
  return undefined;
}

/**
 * Reads a boolean flag from filters (`mine` / `writable`).
 */
function resolveBooleanFilter(
  filters: unknown,
  key: 'mine' | 'writable'
): boolean {
  if (!filters || typeof filters !== 'object' || Array.isArray(filters)) {
    return false;
  }
  const value = (filters as Record<string, unknown>)[key];
  return value === true || value === 'true' || value === 1 || value === '1';
}

/**
 * Optional list shape: `view=compact` (query) or `filters.view`.
 */
function resolveSearchView(params: PAMProjectSearchParams): PamSearchViewType {
  const fromQuery =
    typeof (params as { view?: unknown }).view === 'string'
      ? String((params as { view?: string }).view)
          .trim()
          .toLowerCase()
      : '';
  if (fromQuery === 'compact' || fromQuery === 'full') {
    return fromQuery;
  }
  if (
    params.filters &&
    typeof params.filters === 'object' &&
    !Array.isArray(params.filters)
  ) {
    const fromFilters = (params.filters as { view?: unknown }).view;
    if (fromFilters === 'compact' || fromFilters === 'full') {
      return fromFilters;
    }
  }
  return 'full';
}

type JoinEnvFieldsResult<T extends '*' | readonly EnvField[]> = T extends '*'
  ? `${typeof PAMProjectEnvKey}: ${typeof PAMEnvTableName}(*)`
  : T extends readonly EnvField[]
    ? `${typeof PAMProjectEnvKey}: ${typeof PAMEnvTableName}(${Join<T>})`
    : never;

@injectable()
export class PAMProjectRepo extends BaseRepository<
  PAMProjectRaw,
  SearchPAMRawProject
> {
  @inject(I.Logger)
  protected logger!: LoggerInterface;

  constructor(
    @inject(PAMSupabaseRepo)
    protected supabaseRepo: PAMSupabaseRepo<PAMProjectRaw>
  ) {
    super(PAMProjectTableName);
  }

  /**
   * @override
   */
  public insert(params: RepoInsertParams<PAMProjectRaw>): Promise<void>;
  /**
   * @override
   */
  public insert(
    params: RepoInsertGetParams<PAMProjectRaw>
  ): Promise<SearchPAMRawProject>;
  /**
   * @override
   */
  public async insert(
    params: RepoInsertParams<PAMProjectRaw> | RepoInsertGetParams<PAMProjectRaw>
  ): Promise<SearchPAMRawProject | void> {
    return await this.supabaseRepo.insert(params);
  }

  /**
   * search 方法可能返回除了 is_deleted 的所有属性
   *
   * @override
   */
  public async search(
    params: PAMProjectSearchParams
  ): Promise<ResourceSearchResult<SearchPAMRawProject>> {
    const { page = 1, pageSize = 20, user_id, fields } = params;
    const keyword = params.keyword?.trim();
    const categoryFilter = resolveCategoryFilter(params.filters);
    const visibilityFilter = resolveVisibilityFilter(params.filters);
    const mineFilter = resolveBooleanFilter(params.filters, 'mine');
    const writableFilter = resolveBooleanFilter(params.filters, 'writable');
    const searchView = resolveSearchView(params);

    if (
      (visibilityFilter === 'private' || mineFilter || writableFilter) &&
      !user_id
    ) {
      return {
        page,
        pageSize,
        total: 0,
        items: [],
        hasMore: false
      };
    }

    const where: FilterTriple<PAMProjectRaw>[] = [
      ['is_deleted', Operators.eq, DeleteStatus.UNDELETE]
    ];
    if (categoryFilter) {
      where.push(['category', Operators.eq, categoryFilter]);
    }
    if (mineFilter && user_id) {
      where.push(['owner_id', Operators.eq, user_id]);
    }

    const teamIds = user_id
      ? await this.listActiveTeamIdsForUserAdmin(user_id)
      : [];

    let whereOr: FilterTriple<PAMProjectRaw>[] | undefined;

    if (visibilityFilter === 'public') {
      where.push(['is_public', Operators.eq, PAMPublicType.public]);
    } else if (visibilityFilter === 'private') {
      where.push(['is_public', Operators.eq, PAMPublicType.private]);
      whereOr = [['owner_id', Operators.eq, user_id!]];
      if (teamIds.length > 0) {
        whereOr.push([
          'team_id',
          Operators.in,
          teamIds
        ] as FilterTriple<PAMProjectRaw>);
      }
    } else {
      whereOr = [['is_public', Operators.eq, PAMPublicType.public]];
      if (user_id) {
        whereOr.push(['owner_id', Operators.eq, user_id]);
        if (teamIds.length > 0) {
          whereOr.push([
            'team_id',
            Operators.in,
            teamIds
          ] as FilterTriple<PAMProjectRaw>);
        }
      }
    }

    if (writableFilter && user_id && !mineFilter) {
      // Writable = owner OR active team member (same set as teamIds).
      const writableOr: FilterTriple<PAMProjectRaw>[] = [
        ['owner_id', Operators.eq, user_id]
      ];
      if (teamIds.length > 0) {
        writableOr.push([
          'team_id',
          Operators.in,
          teamIds
        ] as FilterTriple<PAMProjectRaw>);
      }
      // Intersect with prior whereOr via AND(owner|team) — replace visibility
      // OR with writable OR when no public branch should remain.
      whereOr = writableOr;
    }

    const compactFields = [
      'id',
      'slug',
      'name',
      'owner_id',
      'team_id'
    ] as (keyof SearchPAMRawProject)[];

    return await this.supabaseRepo.search({
      table: this.getRepoName(),
      fields:
        fields ??
        (searchView === 'compact' ? compactFields : SearchPAMProjectFields),
      page: page,
      pageSize: pageSize,
      sort: params.sort,
      // Web infinite scroll skips count on page 2+; CLI `compact` always needs
      // an exact total for the projects footer.
      includeCount:
        params.includeCount ?? (page <= 1 || searchView === 'compact'),
      exactCount: params.exactCount,
      // Substring match across project text fields (not FTS / search_vector).
      ilikeOr: keyword
        ? {
            columns:
              searchView === 'compact'
                ? ['name', 'slug']
                : [
                    'name',
                    'slug',
                    'description',
                    'stack',
                    'category',
                    'repo_url'
                  ],
            query: keyword
          }
        : undefined,
      where,
      whereOr
    });
  }

  /**
   * Active team ids for a user (admin; used by legacy search fallback).
   */
  protected async listActiveTeamIdsForUserAdmin(
    userId: string
  ): Promise<string[]> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r0 = await admin
      .from('pam_role_team_members')
      .select('team_id, pam_roles ( key ), pam_role_teams ( slug )')
      .eq('user_id', userId)
      .eq('status', 'active');
    this.supabaseRepo.throwIfError(r0);
    const rows = (r0.data ?? []) as unknown as Array<{
      team_id: string;
      pam_roles: { key: string } | null;
      pam_role_teams: { slug: string } | null;
    }>;
    return rows
      .filter((row) =>
        isTeamMembershipEffective(
          row.pam_role_teams?.slug,
          userId,
          row.pam_roles?.key
        )
      )
      .map((row) => row.team_id);
  }

  /**
   * Batch-load env summaries for list cards (keeps pagination on projects only).
   */
  private async listEnvironmentsForProjectIds(
    projectIds: readonly string[]
  ): Promise<Map<string, Pick<PAMEnvWriteable, 'id' | 'name' | 'url'>[]>> {
    const map = new Map<
      string,
      Pick<PAMEnvWriteable, 'id' | 'name' | 'url'>[]
    >();
    if (projectIds.length === 0) {
      return map;
    }

    const admin = this.supabaseRepo.getAdminSupabase();
    const r1 = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,project_id')
      .in('project_id', [...projectIds]);
    this.supabaseRepo.throwIfError(r1);
    const data = r1.data;

    for (const row of data ?? []) {
      const projectId = String(row.project_id);
      const env = {
        id: row.id,
        name: row.name,
        url: row.url
      } as Pick<PAMEnvWriteable, 'id' | 'name' | 'url'>;
      const list = map.get(projectId);
      if (list) {
        list.push(env);
      } else {
        map.set(projectId, [env]);
      }
    }

    return map;
  }

  /**
   * Maps a `pam_env_variables` row to the API variable shape.
   */
  protected mapVariableRow(row: {
    id: string;
    key: string;
    value: string;
    sensitive: boolean | null;
    comments: unknown;
  }): PAMVariable {
    const comments = PAMEnvVariableNormalizeUtil.normalizeComments(
      row.comments
    );
    return {
      id: row.id,
      key: row.key,
      value: row.value ?? '',
      sensitive: row.sensitive === true,
      ...(comments !== undefined ? { comments } : {})
    };
  }

  /**
   * Loads variables for many environments (admin), ordered by sort_order.
   */
  protected async listVariablesByEnvironmentIdsAdmin(
    environmentIds: readonly string[]
  ): Promise<Map<string, PAMVariable[]>> {
    const map = new Map<string, PAMVariable[]>();
    if (environmentIds.length === 0) {
      return map;
    }

    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin
      .from(PAMEnvVariableTableName)
      .select('id,environment_id,key,value,sensitive,comments,sort_order')
      .in('environment_id', [...environmentIds])
      .order('sort_order', { ascending: true })
      .order('key', { ascending: true });
    this.supabaseRepo.throwIfError(result);

    for (const row of result.data ?? []) {
      const envId = String(row.environment_id);
      const variable = this.mapVariableRow(row);
      const list = map.get(envId);
      if (list) {
        list.push(variable);
      } else {
        map.set(envId, [variable]);
      }
    }

    return map;
  }

  /**
   * 只数每个环境的变量行，不读取值。
   *
   * @param environmentIds - 环境 id
   * @returns environmentId → 变量条数
   */
  public async countVariablesByEnvironmentIds(
    environmentIds: readonly string[]
  ): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (environmentIds.length === 0) {
      return map;
    }

    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin
      .from(PAMEnvVariableTableName)
      .select('environment_id')
      .in('environment_id', [...environmentIds]);
    this.supabaseRepo.throwIfError(result);

    for (const row of result.data ?? []) {
      const envId = String(row.environment_id);
      map.set(envId, (map.get(envId) ?? 0) + 1);
    }
    return map;
  }

  /**
   * Overwrites `variables` on each environment from `pam_env_variables`.
   */
  protected async hydrateEnvironmentsVariables<
    T extends { id: string; variables?: PAMVariable[] }
  >(environments: T[]): Promise<T[]> {
    if (environments.length === 0) {
      return environments;
    }
    const byEnv = await this.listVariablesByEnvironmentIdsAdmin(
      environments.map((env) => env.id)
    );
    return environments.map((env) => ({
      ...env,
      variables: byEnv.get(env.id) ?? []
    }));
  }

  /**
   * Replaces all variable rows for one environment (delete + insert).
   * Does not write the legacy JSONB column.
   */
  protected async replaceEnvironmentVariableRows(
    environmentId: string,
    variables: PAMVariable[],
    options?: { admin?: boolean }
  ): Promise<void> {
    const client = options?.admin
      ? this.supabaseRepo.getAdminSupabase()
      : await this.supabaseRepo.getSupabase();

    const del = await client
      .from(PAMEnvVariableTableName)
      .delete()
      .eq('environment_id', environmentId);
    this.supabaseRepo.throwIfError(del);

    if (variables.length === 0) {
      return;
    }

    const rows = variables.map((variable, index) => ({
      id: variable.id || uuid(),
      environment_id: environmentId,
      key: variable.key,
      value: variable.value ?? '',
      sensitive: variable.sensitive === true,
      comments:
        variable.comments && variable.comments.length > 0
          ? variable.comments
          : null,
      sort_order: index
    }));

    const ins = await client.from(PAMEnvVariableTableName).insert(rows);
    this.supabaseRepo.throwIfError(ins);
  }

  /**
   * Incremental write: delete by id, then upsert rows (by id when present).
   */
  public async patchEnvironmentVariableRowsAdmin(
    environmentId: string,
    patch: { upsert: PAMVariable[]; deleteIds: string[] }
  ): Promise<void> {
    const admin = this.supabaseRepo.getAdminSupabase();

    if (patch.deleteIds.length > 0) {
      const del = await admin
        .from(PAMEnvVariableTableName)
        .delete()
        .eq('environment_id', environmentId)
        .in('id', patch.deleteIds);
      this.supabaseRepo.throwIfError(del);
    }

    if (patch.upsert.length === 0) {
      return;
    }

    // Keep sort_order after existing max so new rows append stably.
    const maxOrderResult = await admin
      .from(PAMEnvVariableTableName)
      .select('sort_order')
      .eq('environment_id', environmentId)
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();
    this.supabaseRepo.throwIfError(maxOrderResult);
    let nextOrder =
      typeof maxOrderResult.data?.sort_order === 'number'
        ? maxOrderResult.data.sort_order + 1
        : 0;

    for (const variable of patch.upsert) {
      const id = variable.id || uuid();
      const row = {
        id,
        environment_id: environmentId,
        key: variable.key,
        value: variable.value ?? '',
        sensitive: variable.sensitive === true,
        comments:
          variable.comments && variable.comments.length > 0
            ? variable.comments
            : null,
        sort_order: nextOrder,
        updated_at: new Date().toISOString()
      };

      if (variable.id) {
        const existing = await admin
          .from(PAMEnvVariableTableName)
          .select('id,sort_order')
          .eq('environment_id', environmentId)
          .eq('id', variable.id)
          .maybeSingle();
        this.supabaseRepo.throwIfError(existing);
        if (existing.data) {
          const upd = await admin
            .from(PAMEnvVariableTableName)
            .update({
              key: row.key,
              value: row.value,
              sensitive: row.sensitive,
              comments: row.comments,
              updated_at: row.updated_at
            })
            .eq('id', variable.id)
            .eq('environment_id', environmentId);
          this.supabaseRepo.throwIfError(upd);
          continue;
        }
      }

      const ins = await admin.from(PAMEnvVariableTableName).insert(row);
      this.supabaseRepo.throwIfError(ins);
      nextOrder += 1;
    }
  }

  /**
   * 搜索项目列表 — prefers `pam_search_projects` RPC (one DB round-trip).
   *
   * @param params
   * @returns
   */
  public async searchProjects(
    params: PAMProjectSearchParams
  ): Promise<ResourceSearchResult<SearchPAMProject>> {
    try {
      return await this.rpcSearchProjects(params);
    } catch (error) {
      if (isPamSearchRpcUnavailable(error)) {
        this.logger.warn(
          '[PAMProjectRepo] pam_search_projects unavailable, using legacy search'
        );
        return this.searchProjectsLegacy(params);
      }
      throw error;
    }
  }

  private async rpcSearchProjects(
    params: PAMProjectSearchParams
  ): Promise<ResourceSearchResult<SearchPAMProject>> {
    const { page = 1, pageSize = 20, user_id } = params;
    const keyword = params.keyword?.trim();
    const categoryFilter = resolveCategoryFilter(params.filters);
    const visibilityFilter = resolveVisibilityFilter(params.filters);
    const mineFilter = resolveBooleanFilter(params.filters, 'mine');
    const writableFilter = resolveBooleanFilter(params.filters, 'writable');
    const searchView = resolveSearchView(params);

    const admin = this.supabaseRepo.getAdminSupabase();
    const sortBy = resolvePamListSortBy(params.sort);
    const sortOrder = resolvePamListSortOrder(params.sort);
    const { data, error } = await admin.rpc(PAMSearchProjectsSQLFunctionName, {
      p_user_id: user_id ?? null,
      p_visibility: visibilityFilter ?? null,
      p_category: categoryFilter ?? null,
      p_keyword: keyword ?? null,
      p_page: page,
      p_page_size: pageSize,
      // Web skips count on page 2+; CLI compact always wants an exact total.
      p_include_count:
        params.includeCount ?? (page <= 1 || searchView === 'compact'),
      p_include_owner_id: Boolean(user_id),
      p_sort_by: sortBy,
      p_sort_order: sortOrder,
      p_mine: mineFilter,
      p_writable: writableFilter,
      p_view: searchView
    });

    this.supabaseRepo.throwIfError({ data, error });

    const payload = data as ResourceSearchResult<SearchPAMProject>;
    return {
      page: payload.page ?? page,
      pageSize: payload.pageSize ?? pageSize,
      total: payload.total ?? 0,
      hasMore: payload.hasMore ?? false,
      items: (payload.items ?? []) as SearchPAMProject[]
    };
  }

  /**
   * Legacy: PostgREST search + batch env load (two round-trips).
   */
  private async searchProjectsLegacy(
    params: PAMProjectSearchParams
  ): Promise<ResourceSearchResult<SearchPAMProject>> {
    const excludedFields = params.user_id ? [] : ['owner_id'];

    const fields = SearchPAMProjectFields.filter(
      (field) => !excludedFields.includes(field)
    );

    const result = await this.search({
      ...params,
      fields
    });

    const items = result.items ?? [];
    if (items.length === 0) {
      return result as ResourceSearchResult<SearchPAMProject>;
    }

    const envMap = await this.listEnvironmentsForProjectIds(
      items.map((item) => item.id)
    );

    const withEnvs = items.map((project) =>
      Object.assign({}, project, {
        [PAMProjectEnvKey]: envMap.get(project.id) ?? []
      })
    ) as SearchPAMProject[];

    return Object.assign({}, result, { items: withEnvs });
  }

  /**
   * Loads project basics by UUID or slug (admin; access checked in service).
   */
  public async getProjectDetailAdmin(
    idOrSlug: string
  ): Promise<SearchPAMRawProject | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const column = uuidSchema.safeParse(idOrSlug).success ? 'id' : 'slug';
    const r2 = await admin
      .from(this.getRepoName())
      .select(SearchPAMProjectFields.join(','))
      .eq(column, idOrSlug)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r2);
    const data = r2.data;

    return data as SearchPAMRawProject | null;
  }

  /**
   * Loads project + environments by UUID or slug (admin; access checked in service).
   */
  public async getProjectDetailWithEnvironmentsAdmin(
    idOrSlug: string
  ): Promise<PAMProjectDetail | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const column = uuidSchema.safeParse(idOrSlug).success ? 'id' : 'slug';
    const r3 = await admin
      .from(this.getRepoName())
      .select(
        SearchPAMProjectFields.join(',') +
          `,${PAMProjectEnvKey}: ${PAMEnvTableName}(id,name,url,is_protected)`
      )
      .eq(column, idOrSlug)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r3);
    const data = r3.data;

    if (!data) {
      return null;
    }

    const detail = data as unknown as PAMProjectDetail;
    if (Array.isArray(detail.environments)) {
      detail.environments = await this.hydrateEnvironmentsVariables(
        detail.environments
      );
    }
    return detail;
  }

  /**
   * 获取项目及其所有环境（联表查询）
   *
   * 获取用户的一个 project, 包含 RLS 包含 env
   *
   */
  public async getProjectWithEnvironments(
    id: string
  ): Promise<PAMProjectDetail | null> {
    const supabase = await this.supabaseRepo.getSupabase();
    const r4 = await supabase
      .from(this.getRepoName())
      .select(
        SearchPAMProjectFields.join(',') +
          `,${PAMProjectEnvKey}: ${PAMEnvTableName}(id,name,url,is_protected)`
      )
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE) // 新增过滤
      .maybeSingle();
    this.supabaseRepo.throwIfError(r4);
    const data = r4.data;

    if (!data) {
      return null;
    }

    const detail = data as unknown as PAMProjectDetail;
    if (Array.isArray(detail.environments)) {
      detail.environments = await this.hydrateEnvironmentsVariables(
        detail.environments
      );
    }
    return detail;
  }

  /**
   * Loads project + environments via admin (Brain / CLI; access checked in service).
   *
   * @param id - Project id
   */
  public async getProjectWithEnvironmentsAdmin(
    id: string
  ): Promise<PAMProjectDetail | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r5 = await admin
      .from(this.getRepoName())
      .select(
        SearchPAMProjectFields.join(',') +
          `,${PAMProjectEnvKey}: ${PAMEnvTableName}(id,name,url,is_protected)`
      )
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r5);
    const data = r5.data;

    if (!data) {
      return null;
    }

    const detail = data as unknown as PAMProjectDetail;
    if (Array.isArray(detail.environments)) {
      detail.environments = await this.hydrateEnvironmentsVariables(
        detail.environments
      );
    }
    return detail;
  }

  /**
   * 获取用户的一个 project, 包含 RLS 不包含 env
   * @param id
   * @returns
   */
  public async getProjectById(id: string): Promise<SearchPAMRawProject | null> {
    const supabase = await this.supabaseRepo.getSupabase();

    const r6 = await supabase
      .from(this.getRepoName())
      .select(SearchPAMProjectFields.join(','))
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE) // 新增过滤
      .maybeSingle();
    this.supabaseRepo.throwIfError(r6);
    const data = r6.data;

    return data as never;
  }

  /**
   * Loads project basics via admin (Brain / CLI; access checked in service).
   *
   * @param id - Project id
   */
  public async getProjectByIdAdmin(
    id: string
  ): Promise<SearchPAMRawProject | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r7 = await admin
      .from(this.getRepoName())
      .select(SearchPAMProjectFields.join(','))
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r7);
    const data = r7.data;

    return data as never;
  }

  /**
   * 检查项目是否有权限
   *
   * id 只能是自己的，不论是 public 还是 private
   *
   * @param id
   * @returns
   */
  public async hasAuthProject(id: string): Promise<boolean> {
    const supabase = await this.supabaseRepo.getSupabase();

    const userResult = await supabase.auth.getUser();
    this.supabaseRepo.throwIfError(userResult);

    const userId = userResult.data.user?.id;

    if (!userId) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const result = await supabase
      .from(this.getRepoName())
      .select('id')
      .eq('id', id)
      .eq('owner_id', userId)
      .eq('is_deleted', DeleteStatus.UNDELETE) // 新增过滤
      .maybeSingle();
    this.supabaseRepo.throwIfError(result);
    return !isEmpty(result.data);
  }

  public async getEnvIdAndNamesByProjectId(
    id: string
  ): Promise<Pick<PAMEnvRaw, 'id' | 'name'>[]> {
    // 环境表本身没有 is_deleted，但通过 project_id 关联的项目需存在且未删除
    // 此处我们信任调用者已检查项目存在，暂不添加额外查询
    const supabase = await this.supabaseRepo.getSupabase();

    const r9 = await supabase
      .from(PAMEnvTableName)
      .select('id,name')
      .eq('project_id', id);
    this.supabaseRepo.throwIfError(r9);
    const data = r9.data;

    return data || [];
  }

  /**
   * Loads environments for a project.
   *
   * @param projectId - Project id
   * @param options.withVariables - When true, hydrate from `pam_env_variables`
   */
  public async getEnvironmentsByProjectId(
    projectId: string,
    options?: { withVariables?: boolean }
  ): Promise<
    Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'variables' | 'is_protected'>[]
  > {
    // Admin: used after ownership assert (Brain / CLI have no RLS session).
    const admin = this.supabaseRepo.getAdminSupabase();

    const r10 = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('project_id', projectId);
    this.supabaseRepo.throwIfError(r10);
    const data = (r10.data || []) as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    >[];

    if (options?.withVariables) {
      return this.hydrateEnvironmentsVariables(data);
    }

    return data.map((env) => ({ ...env, variables: [] }));
  }

  /**
   * Distinct non-empty categories from visible projects
   * (public + owned + team-shared).
   *
   * Single admin select of `category` only — no env join, no exact count,
   * no paginated `searchProjects` (that path was 2s+ for a few strings).
   *
   * @param userId - Optional authenticated user id
   * @param teamProjectIds - Project ids on teams the user belongs to
   */
  public async listDistinctCategories(
    userId?: string,
    teamProjectIds: string[] = []
  ): Promise<string[]> {
    const supabase = this.supabaseRepo.getAdminSupabase();
    let query = supabase
      .from(this.getRepoName())
      .select('category')
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .not('category', 'is', null);

    if (userId) {
      const parts = [`is_public.eq.1`, `owner_id.eq.${userId}`];
      if (teamProjectIds.length > 0) {
        parts.push(`id.in.(${teamProjectIds.join(',')})`);
      }
      query = query.or(parts.join(','));
    } else {
      query = query.eq('is_public', 1);
    }

    const r11 = await query.limit(1000);
    this.supabaseRepo.throwIfError(r11);
    const data = r11.data;

    return this.normalizeCategoryList(
      (data ?? []).map((row) =>
        typeof row.category === 'string' ? row.category : ''
      )
    );
  }

  /**
   * Project ids attached to any of the given teams (admin).
   */
  public async listIdsByTeamIdsAdmin(teamIds: string[]): Promise<string[]> {
    if (teamIds.length === 0) {
      return [];
    }
    const admin = this.supabaseRepo.getAdminSupabase();
    const r12 = await admin
      .from(this.getRepoName())
      .select('id')
      .in('team_id', teamIds)
      .eq('is_deleted', DeleteStatus.UNDELETE);
    this.supabaseRepo.throwIfError(r12);
    const data = r12.data;
    return (data ?? []).map((row) => row.id as string);
  }

  /**
   * Dedupes, trims, and sorts category labels (zh).
   *
   * @param raw - RPC text[] or select column values
   */
  protected normalizeCategoryList(raw: unknown): string[] {
    const unique = new Set<string>();
    const list = Array.isArray(raw) ? raw : [];
    for (const item of list) {
      const value = typeof item === 'string' ? item.trim() : '';
      if (value.length > 0) {
        unique.add(value);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'zh'));
  }

  /**
   * Minimal project row for read-access checks (admin).
   * Accepts UUID or slug.
   */
  public async getProjectAccessAdmin(
    projectId: string
  ): Promise<Pick<
    PAMProjectRaw,
    'id' | 'slug' | 'is_public' | 'owner_id' | 'team_id'
  > | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const column = uuidSchema.safeParse(projectId).success ? 'id' : 'slug';
    const r13 = await admin
      .from(this.getRepoName())
      .select('id,slug,is_public,owner_id,team_id')
      .eq(column, projectId)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r13);
    const data = r13.data;

    return data as Pick<
      PAMProjectRaw,
      'id' | 'slug' | 'is_public' | 'owner_id' | 'team_id'
    > | null;
  }

  public async setProjectTeamIdAdmin(
    projectId: string,
    teamId: string | null
  ): Promise<void> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r14 = await admin
      .from(this.getRepoName())
      .update({ team_id: teamId })
      .eq('id', projectId)
      .eq('is_deleted', DeleteStatus.UNDELETE);
    this.supabaseRepo.throwIfError(r14);
  }

  /**
   * 按 id 批量取项目基础字段（admin；管理后台 CI 绑定展示）。
   *
   * @param projectIds - 项目 UUID 列表
   */
  public async listBasicsByIdsAdmin(
    projectIds: readonly string[]
  ): Promise<Array<Pick<PAMProjectRaw, 'id' | 'name' | 'slug'>>> {
    if (projectIds.length === 0) {
      return [];
    }
    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin
      .from(this.getRepoName())
      .select('id,name,slug')
      .in('id', [...projectIds])
      .eq('is_deleted', DeleteStatus.UNDELETE);
    this.supabaseRepo.throwIfError(result);
    return (result.data ?? []) as Array<
      Pick<PAMProjectRaw, 'id' | 'name' | 'slug'>
    >;
  }

  /**
   * Projects currently attached to a team (admin client).
   */
  public async listByTeamIdAdmin(
    teamId: string
  ): Promise<
    Array<Pick<PAMProjectRaw, 'id' | 'name' | 'slug' | 'owner_id' | 'team_id'>>
  > {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r15 = await admin
      .from(this.getRepoName())
      .select('id,name,slug,owner_id,team_id')
      .eq('team_id', teamId)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .order('updated_at', { ascending: false });
    this.supabaseRepo.throwIfError(r15);
    const data = r15.data;

    return (data ?? []) as Array<
      Pick<PAMProjectRaw, 'id' | 'name' | 'slug' | 'owner_id' | 'team_id'>
    >;
  }

  /**
   * Owner check via admin client (no Supabase Auth session required).
   *
   * @param projectId - Project id
   * @param ownerId - User id
   */
  public async isProjectOwnedByUser(
    projectId: string,
    ownerId: string
  ): Promise<boolean> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r16 = await admin
      .from(this.getRepoName())
      .select('id')
      .eq('id', projectId)
      .eq('owner_id', ownerId)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r16);
    const data = r16.data;
    return !isEmpty(data);
  }

  /**
   * Loads a single environment with admin client (CLI / owner-checked paths).
   *
   * @param projectId - Project id
   * @param envId - Environment id
   */
  public async getEnvironmentByIdAdmin(
    projectId: string,
    envId: string
  ): Promise<Pick<
    PAMEnvRaw,
    'id' | 'name' | 'url' | 'variables' | 'is_protected'
  > | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r17 = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('project_id', projectId)
      .eq('id', envId)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r17);
    const data = r17.data as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    > | null;

    if (!data) {
      return null;
    }
    const [hydrated] = await this.hydrateEnvironmentsVariables([data]);
    return hydrated ?? null;
  }

  /**
   * Updates environment variables with admin client.
   *
   * @param projectId - Project id
   * @param envId - Environment id
   * @param variables - Variables to persist
   */
  public async updateEnvironmentVariablesAdmin(
    projectId: string,
    envId: string,
    variables: PAMVariable[]
  ): Promise<PAMEnvWriteable> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const meta = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('id', envId)
      .eq('project_id', projectId)
      .maybeSingle();
    this.supabaseRepo.throwIfError(meta);
    if (!meta.data) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    await this.replaceEnvironmentVariableRows(envId, variables, {
      admin: true
    });

    const [hydrated] = await this.hydrateEnvironmentsVariables([
      meta.data as Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'is_protected'>
    ]);
    return hydrated as PAMEnvWriteable;
  }

  /**
   * Loads a single environment for a project (including variables).
   *
   * @param projectId - Project id
   * @param envId - Environment id
   * @returns Environment row or null when missing
   */
  public async getEnvironmentById(
    projectId: string,
    envId: string
  ): Promise<Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'variables'> | null> {
    const supabase = await this.supabaseRepo.getSupabase();

    const r19 = await supabase
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('project_id', projectId)
      .eq('id', envId)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r19);
    const data = r19.data as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    > | null;

    if (!data) {
      return null;
    }
    const [hydrated] = await this.hydrateEnvironmentsVariables([data]);
    return hydrated ?? null;
  }

  /**
   * Loads an environment for CLI export using the admin client.
   * Caller must have already asserted project access (owner or collaborator).
   *
   * @param projectId - Project id
   * @param envId - Environment id
   * @returns Project slug + environment row, or null when missing
   */
  public async getEnvironmentForExport(
    projectId: string,
    envId: string
  ): Promise<{
    projectSlug: string;
    environment: Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'variables' | 'is_protected'
    >;
  } | null> {
    const admin = this.supabaseRepo.getAdminSupabase();

    const projectResult = await admin
      .from(this.getRepoName())
      .select('id,slug')
      .eq('id', projectId)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(projectResult);
    if (!projectResult.data) {
      return null;
    }

    const envResult = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('project_id', projectId)
      .eq('id', envId)
      .maybeSingle();
    this.supabaseRepo.throwIfError(envResult);
    if (!envResult.data) {
      return null;
    }

    const [environment] = await this.hydrateEnvironmentsVariables([
      envResult.data as Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'is_protected'>
    ]);

    return {
      projectSlug: (projectResult.data as { slug: string }).slug,
      environment: environment as Pick<
        PAMEnvRaw,
        'id' | 'name' | 'url' | 'variables' | 'is_protected'
      >
    };
  }

  /**
   * One environment by project uuid + name, including variables (admin).
   * Callers must assert access in the service layer first.
   */
  public async getEnvironmentByNameAdmin(
    projectId: string,
    name: string
  ): Promise<Pick<
    PAMEnvRaw,
    'id' | 'name' | 'url' | 'variables' | 'is_protected'
  > | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('project_id', projectId)
      .eq('name', name)
      .maybeSingle();
    this.supabaseRepo.throwIfError(result);

    if (!result.data) {
      return null;
    }
    const [hydrated] = await this.hydrateEnvironmentsVariables([
      result.data as Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'is_protected'>
    ]);
    return hydrated ?? null;
  }

  /**
   * Updates environment settings (protected flag / url) with admin client.
   *
   * @param projectId - Project id
   * @param envId - Environment id
   * @param patch - Fields to change
   */
  public async updateEnvironmentSettingsAdmin(
    projectId: string,
    envId: string,
    patch: { isProtected?: boolean; url?: string }
  ): Promise<PAMEnvWriteable> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin
      .from(PAMEnvTableName)
      .update({
        ...(patch.isProtected !== undefined
          ? { is_protected: patch.isProtected }
          : {}),
        ...(patch.url !== undefined ? { url: patch.url } : {})
      })
      .eq('id', envId)
      .eq('project_id', projectId)
      .select('id,name,url,is_protected')
      .maybeSingle();
    this.supabaseRepo.throwIfError(result);

    if (!result.data) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const [hydrated] = await this.hydrateEnvironmentsVariables([
      result.data as Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'is_protected'>
    ]);
    return hydrated as PAMEnvWriteable;
  }

  /**
   * @deprecated Prefer {@link getEnvironmentForExport} after assertProjectAccess.
   */
  public async getOwnedEnvironmentForExport(
    projectId: string,
    envId: string,
    ownerId: string
  ): Promise<{
    projectSlug: string;
    environment: Pick<PAMEnvRaw, 'id' | 'name' | 'url' | 'variables'>;
  } | null> {
    const owned = await this.isProjectOwnedByUser(projectId, ownerId);
    if (!owned) {
      return null;
    }
    return this.getEnvironmentForExport(projectId, envId);
  }

  /**
   * Inserts a new environment row under a project.
   *
   * @param projectId - Project id
   * @param data - Name, url, variables to persist
   * @returns Created environment
   */
  public async createEnvironment(
    projectId: string,
    data: {
      name: string;
      url: string;
      variables?: PAMVariable[];
    }
  ): Promise<PAMEnvWriteable> {
    const supabase = await this.supabaseRepo.getSupabase();

    const r22 = await supabase
      .from(PAMEnvTableName)
      .insert({
        project_id: projectId,
        name: data.name,
        url: data.url
      })
      .select('id,name,url,is_protected')
      .single();
    this.supabaseRepo.throwIfError(r22);
    const created = r22.data as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    >;

    const variables = data.variables || [];
    if (variables.length > 0) {
      await this.replaceEnvironmentVariableRows(created.id, variables);
    }

    const [hydrated] = await this.hydrateEnvironmentsVariables([created]);
    return hydrated as PAMEnvWriteable;
  }

  /**
   * Inserts an environment with admin client (CLI / owner-checked paths).
   * Callers must assert project ownership in the service layer first.
   *
   * @param projectId - Project id
   * @param data - Name, url, variables to persist
   * @returns Created environment
   */
  public async createEnvironmentAdmin(
    projectId: string,
    data: {
      name: string;
      url: string;
      variables?: PAMVariable[];
    }
  ): Promise<PAMEnvWriteable> {
    const admin = this.supabaseRepo.getAdminSupabase();

    const r23 = await admin
      .from(PAMEnvTableName)
      .insert({
        project_id: projectId,
        name: data.name,
        url: data.url
      })
      .select('id,name,url,is_protected')
      .single();
    this.supabaseRepo.throwIfError(r23);
    const created = r23.data as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    >;

    const variables = data.variables || [];
    if (variables.length > 0) {
      await this.replaceEnvironmentVariableRows(created.id, variables, {
        admin: true
      });
    }

    const [hydrated] = await this.hydrateEnvironmentsVariables([created]);
    return hydrated as PAMEnvWriteable;
  }

  /**
   * Lists env id/name pairs with admin client (CLI duplicate checks).
   *
   * @param projectId - Project id
   */
  public async getEnvIdAndNamesByProjectIdAdmin(
    projectId: string
  ): Promise<Pick<PAMEnvRaw, 'id' | 'name'>[]> {
    const admin = this.supabaseRepo.getAdminSupabase();

    const r24 = await admin
      .from(PAMEnvTableName)
      .select('id,name')
      .eq('project_id', projectId);
    this.supabaseRepo.throwIfError(r24);
    const data = r24.data;

    return data || [];
  }

  /**
   * Deletes an environment belonging to a project.
   *
   * @param projectId - Project id
   * @param envId - Environment id
   */
  public async deleteEnvironment(
    projectId: string,
    envId: string
  ): Promise<void> {
    const existing = await this.getEnvironmentById(projectId, envId);
    if (!existing) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const supabase = await this.supabaseRepo.getSupabase();
    const r25 = await supabase
      .from(PAMEnvTableName)
      .delete()
      .eq('id', envId)
      .eq('project_id', projectId);
    this.supabaseRepo.throwIfError(r25);
  }

  /**
   * Deletes an environment with admin client (CLI / owner-checked paths).
   *
   * @param projectId - Project id
   * @param envId - Environment id
   */
  public async deleteEnvironmentAdmin(
    projectId: string,
    envId: string
  ): Promise<void> {
    const existing = await this.getEnvironmentByIdAdmin(projectId, envId);
    if (!existing) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    const admin = this.supabaseRepo.getAdminSupabase();
    const r26 = await admin
      .from(PAMEnvTableName)
      .delete()
      .eq('id', envId)
      .eq('project_id', projectId);
    this.supabaseRepo.throwIfError(r26);
  }

  /**
   * Replaces variable rows for one environment.
   *
   * @param projectId - Project id
   * @param envId - Environment id
   * @param variables - Variables to persist (already encrypted if needed)
   * @returns Updated environment
   */
  public async updateEnvironmentVariables(
    projectId: string,
    envId: string,
    variables: PAMVariable[]
  ): Promise<PAMEnvWriteable> {
    const supabase = await this.supabaseRepo.getSupabase();
    const r27 = await supabase
      .from(PAMEnvTableName)
      .select('id,name,url,is_protected')
      .eq('id', envId)
      .eq('project_id', projectId)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r27);
    const data = r27.data as Pick<
      PAMEnvRaw,
      'id' | 'name' | 'url' | 'is_protected'
    > | null;

    if (!data) {
      throw new ExecutorError(API_PAM_ENV_NOT_FOUND);
    }

    await this.replaceEnvironmentVariableRows(envId, variables);
    const [hydrated] = await this.hydrateEnvironmentsVariables([data]);
    return hydrated as PAMEnvWriteable;
  }

  /**
   * 更新项目基本信息（仅字段）
   */
  private async updateProjectFields(
    id: string,
    updates: Partial<PAMProjectUpdate>
  ): Promise<void> {
    if (Object.keys(updates).length === 0) return;

    // Admin write: caller must have asserted ownership (CLI / Brain session).
    const admin = this.supabaseRepo.getAdminSupabase();
    const r28 = await admin
      .from(this.getRepoName())
      .update(updates)
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE); // 防止更新已删除项目
    this.supabaseRepo.throwIfError(r28);
  }

  /**
   * 更新现有环境（仅更新传入的字段）
   * - 每个环境对象必须包含 id
   * - 所有 id 必须已存在于数据库中
   * - 不会新增或删除环境
   * @throws 若缺少 id 或 id 不存在，则抛出异常
   */
  private async syncEnvironments(
    projectId: string,
    requestEnvs: Partial<PAMEnvRaw>[]
  ): Promise<void> {
    // Admin write: caller must have asserted ownership (CLI / Brain session).
    const supabase = this.supabaseRepo.getAdminSupabase();

    // 1. 获取当前数据库中该项目的所有环境（仅 id）
    const r29 = await supabase
      .from(PAMEnvTableName)
      .select('id')
      .eq('project_id', projectId);
    this.supabaseRepo.throwIfError(r29);
    const existingRows = r29.data;
    const existingIds = new Set(existingRows?.map((e) => e.id) || []);

    // 2. 区分请求中的更新和新增
    const toUpdate = requestEnvs.filter((env) => env.id);
    const toInsert = requestEnvs.filter((env) => !env.id);

    // 3. 计算需要删除的 id：existingIds - (更新环境的id集合)
    const updateIds = new Set(toUpdate.map((env) => env.id!));
    const toDeleteIds = Array.from(existingIds).filter(
      (id) => !updateIds.has(id)
    );

    // 4. 执行删除
    if (toDeleteIds.length > 0) {
      const r30 = await supabase
        .from(PAMEnvTableName)
        .delete()
        .eq('project_id', projectId)
        .in('id', toDeleteIds);
      this.supabaseRepo.throwIfError(r30);
    }

    // 5. 执行更新（确保 id 存在，但可以在更新时用 project_id 限制）
    for (const env of toUpdate) {
      const updateData: Partial<Pick<PAMEnvRaw, 'name' | 'url'>> = {};
      if (env.name !== undefined) updateData.name = env.name;
      if (env.url !== undefined) updateData.url = env.url;
      if (Object.keys(updateData).length > 0) {
        const r31 = await supabase
          .from(PAMEnvTableName)
          .update(updateData)
          .eq('id', env.id)
          .eq('project_id', projectId); // 防止跨项目更新
        this.supabaseRepo.throwIfError(r31);
        const count = r31.count;

        if (count !== undefined && count === 0) {
          throw new ExecutorError(
            API_PAM_ENV_NOT_FOUND,
            `Environment ${env.id} not found in this project`
          );
        }
      }

      if (env.variables !== undefined && env.id) {
        await this.replaceEnvironmentVariableRows(env.id, env.variables, {
          admin: true
        });
      }
    }

    // 6. 执行新增
    for (const env of toInsert) {
      const r32 = await supabase
        .from(PAMEnvTableName)
        .insert({
          project_id: projectId,
          name: env.name!,
          url: env.url!
        })
        .select('id')
        .single();
      this.supabaseRepo.throwIfError(r32);
      const createdId = (r32.data as { id: string } | null)?.id;
      if (createdId && env.variables && env.variables.length > 0) {
        await this.replaceEnvironmentVariableRows(createdId, env.variables, {
          admin: true
        });
      }
    }
  }

  protected buildJoinEnvFields(fields: '*'): JoinEnvFieldsResult<'*'>;

  protected buildJoinEnvFields<T extends readonly EnvField[]>(
    fields: T
  ): JoinEnvFieldsResult<T>;

  protected buildJoinEnvFields(
    fields: '*' | readonly EnvField[]
  ): JoinEnvFieldsResult<'*' | readonly EnvField[]> {
    if (fields === '*') {
      // Variables come from pam_env_variables via hydrateEnvironmentsVariables.
      fields = ['id', 'name', 'url', 'is_protected'];
    }

    const joinedFields = Array.isArray(fields) ? fields.join(',') : fields;

    return `${PAMProjectEnvKey}: ${PAMEnvTableName}(${joinedFields})` as JoinEnvFieldsResult<
      '*' | readonly EnvField[]
    >;
  }

  /**
   * 更新项目（含环境）
   *
   * TODO: 更新后的 env name 需要去重
   *
   * 但是逻辑分离，并不支持事务
   */
  public async updateProject(
    id: string,
    updates: Partial<Omit<PAMProjectUpdate, 'id'>>
  ): Promise<PAMProjectDetail> {
    const { [PAMProjectEnvKey]: envUpdates, ...projectUpdates } = updates;

    // Admin read: ownership already asserted in service (Brain / CLI).
    const project = await this.getProjectByIdAdmin(id);
    if (!project) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    // 1. 更新项目字段
    await this.updateProjectFields(id, projectUpdates);

    // 2. 更新环境（如果提供了）
    if (envUpdates !== undefined) {
      await this.syncEnvironments(id, envUpdates);
    }

    // 3. 返回最新数据
    const supabase = this.supabaseRepo.getAdminSupabase();
    const r33 = await supabase
      .from(this.getRepoName())
      .select(
        !envUpdates
          ? SearchPAMProjectFields.join(',')
          : [SearchPAMProjectFields, this.buildJoinEnvFields('*')].join(',')
      )
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r33);
    const data = r33.data;

    if (!data) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    this.logger.info(`[PAMProjectRepo] update project ${id} success`);

    const detail = data as unknown as PAMProjectDetail;
    if (envUpdates !== undefined && Array.isArray(detail.environments)) {
      detail.environments = await this.hydrateEnvironmentsVariables(
        detail.environments
      );
    }
    return detail;
  }

  /**
   * 更新项目（含环境）
   *
   * 该方式使用 rpc 更新支持事务
   *
   * @param id
   * @param updates
   * @returns
   */
  public async rpc_updateProject(
    id: string,
    updates: Omit<PAMProjectUpdate, 'id'>
  ): Promise<PAMProjectDetail> {
    const supabase = await this.supabaseRepo.getSupabase();

    // 准备参数
    const { [PAMProjectEnvKey]: envUpdates, ...projectUpdates } = updates;

    // 转换环境数组为 JSONB 格式（Supabase 自动处理）
    const envJson = envUpdates ? envUpdates : null;

    // 调用 RPC
    const r34 = await supabase.rpc(PAMUpdateSQLFunctionName, {
      p_project_id: id,
      p_updates: projectUpdates,
      p_environments: envJson
    });
    this.supabaseRepo.throwIfError(r34);
    const data = r34.data;

    return {
      ...data.project,
      environments: data.environments || []
    };
  }

  public async hasProjectWithSlug(slug: string): Promise<boolean> {
    // Global uniqueness must bypass RLS so CLI (no auth.uid) and private
    // projects owned by others are still detected.
    const result = await this.getProjectWithSlugAdmin(slug);
    return !isEmpty(result);
  }

  public async getProjectWithSlug(
    slug: string
  ): Promise<Pick<PAMProjectDetail, 'id' | 'slug'> | null> {
    const supabase = await this.supabaseRepo.getSupabase();

    const r35 = await supabase
      .from(this.getRepoName())
      .select('id')
      .eq('slug', slug)
      .eq('is_deleted', DeleteStatus.UNDELETE) // 新增过滤
      .maybeSingle();
    this.supabaseRepo.throwIfError(r35);
    const data = r35.data;

    return data as PAMProjectDetail;
  }

  /**
   * Slug lookup with admin client (global uniqueness / CLI).
   *
   * @param slug - Project slug
   */
  public async getProjectWithSlugAdmin(
    slug: string
  ): Promise<Pick<PAMProjectDetail, 'id' | 'slug'> | null> {
    const admin = this.supabaseRepo.getAdminSupabase();

    const r36 = await admin
      .from(this.getRepoName())
      .select('id,slug')
      .eq('slug', slug)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .maybeSingle();
    this.supabaseRepo.throwIfError(r36);
    const data = r36.data;

    return data as Pick<PAMProjectDetail, 'id' | 'slug'> | null;
  }

  /**
   * 创建项目（含环境）
   * - 项目字段由 RLS 自动填充 owner_id
   * - 环境批量插入，自动生成 id
   * - 返回完整的项目及环境列表
   */
  public async createProject(
    params: PAMProjectCreate & {
      owner_id: string;
    }
  ): Promise<PAMProjectDetail> {
    const supabase = await this.supabaseRepo.getSupabase();

    // 分离环境和项目字段
    const { [PAMProjectEnvKey]: envs, ...projectData } = params;

    // 1. 创建项目（RLS 自动设置 owner_id）
    const project = await this.insert({
      table: this.getRepoName(),
      data: projectData as PAMProjectRaw,
      fields: SearchPAMProjectFields
    });

    this.logger.info(`[PAMProjectRepo] create project ${project.id} success`);

    // 2. 创建环境（如果有）
    const createdEnvs: PAMEnvWriteable[] = [];

    this.logger.debug('[PAMProjectRepo] create envs length:', envs?.length);

    if (Array.isArray(envs) && envs.length > 0) {
      for (const env of envs) {
        const r37 = await supabase
          .from(PAMEnvTableName)
          .insert({
            project_id: project.id,
            name: env.name,
            url: env.url
          })
          .select('id,name,url,is_protected')
          .single();
        this.supabaseRepo.throwIfError(r37);
        const row = r37.data as Pick<
          PAMEnvRaw,
          'id' | 'name' | 'url' | 'is_protected'
        >;
        const variables = env.variables || [];
        if (variables.length > 0) {
          await this.replaceEnvironmentVariableRows(row.id, variables);
        }
        const [hydrated] = await this.hydrateEnvironmentsVariables([row]);
        createdEnvs.push(hydrated as PAMEnvWriteable);
      }
    }

    // 3. 组装返回（符合 PAMProjectWithEnvironmentsSchema）
    return {
      ...project,
      [PAMProjectEnvKey]: createdEnvs
    } as never;
  }

  /**
   * Creates a project (+ envs) with admin client.
   * Callers must set `owner_id` from an authenticated user (cookie or CLI).
   * Needed because CLI bearer auth has no Supabase RLS session (`auth.uid()`).
   *
   * @param params - Project create payload including owner_id
   */
  public async createProjectAdmin(
    params: PAMProjectCreate & {
      owner_id: string;
      create_source: PAMProjectRaw['create_source'];
      team_id?: string | null;
    }
  ): Promise<PAMProjectDetail> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const { [PAMProjectEnvKey]: envs, ...projectData } = params;

    const r38 = await admin
      .from(this.getRepoName())
      .insert(projectData as PAMProjectRaw)
      .select(SearchPAMProjectFields.join(','))
      .single();
    this.supabaseRepo.throwIfError(r38);
    const projectRow = r38.data;

    // Dynamic `.select(fields.join(','))` widens PostgREST typings to GenericStringError.
    const project = projectRow as unknown as SearchPAMRawProject;

    this.logger.info(
      `[PAMProjectRepo] create project (admin) ${project.id} success`
    );

    const createdEnvs: PAMEnvWriteable[] = [];

    this.logger.debug(
      '[PAMProjectRepo] create envs (admin) length:',
      envs?.length
    );

    if (Array.isArray(envs) && envs.length > 0) {
      for (const env of envs) {
        const r39 = await admin
          .from(PAMEnvTableName)
          .insert({
            project_id: project.id,
            name: env.name,
            url: env.url
          })
          .select('id,name,url,is_protected')
          .single();
        this.supabaseRepo.throwIfError(r39);
        const row = r39.data as Pick<
          PAMEnvRaw,
          'id' | 'name' | 'url' | 'is_protected'
        >;
        const variables = env.variables || [];
        if (variables.length > 0) {
          await this.replaceEnvironmentVariableRows(row.id, variables, {
            admin: true
          });
        }
        const [hydrated] = await this.hydrateEnvironmentsVariables([row]);
        createdEnvs.push(hydrated as PAMEnvWriteable);
      }
    }

    return {
      ...project,
      [PAMProjectEnvKey]: createdEnvs
    } as never;
  }

  /**
   * 软删除项目（仅标记为删除，不实际删除数据）
   * @param id 项目ID
   * @throws 若项目不存在或已删除，则抛出异常
   */
  public async deleteProject(id: string): Promise<void> {
    const supabase = await this.supabaseRepo.getSupabase();
    const r40 = await supabase
      .from(this.getRepoName())
      .update({ is_deleted: DeleteStatus.DELETE })
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE); // 只允许删除未删除的
    this.supabaseRepo.throwIfError(r40);
    const count = r40.count;

    if (count === 0) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    this.logger.info(`[PAMProjectRepo] soft deleted project ${id}`);
  }

  /**
   * Soft-delete via admin client (CLI / Brain session after ownership assert).
   *
   * @param id - Project id
   */
  public async deleteProjectAdmin(id: string): Promise<void> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r41 = await admin
      .from(this.getRepoName())
      .update({ is_deleted: DeleteStatus.DELETE })
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .select('id');
    this.supabaseRepo.throwIfError(r41);
    const data = r41.data;

    if (!data?.length) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    this.logger.info(`[PAMProjectRepo] soft deleted project (admin) ${id}`);
  }

  /**
   * Transfers all undeleted projects owned by fromUserId to toUserId.
   */
  public async reassignOwnerProjects(
    fromUserId: string,
    toUserId: string
  ): Promise<number> {
    if (fromUserId === toUserId) {
      return 0;
    }

    const admin = this.supabaseRepo.getAdminSupabase();
    const r42 = await admin
      .from(this.getRepoName())
      .update({
        owner_id: toUserId,
        updated_at: new Date().toISOString()
      })
      .eq('owner_id', fromUserId)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .select('id');
    this.supabaseRepo.throwIfError(r42);
    const data = r42.data;
    return data?.length ?? 0;
  }

  /**
   * Transfers ownership via admin client after ownership assert.
   *
   * @param id - Project id
   * @param newOwnerId - New owner user id
   */
  public async transferProjectOwnerAdmin(
    id: string,
    newOwnerId: string
  ): Promise<void> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r43 = await admin
      .from(this.getRepoName())
      .update({
        owner_id: newOwnerId,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('is_deleted', DeleteStatus.UNDELETE)
      .select('id');
    this.supabaseRepo.throwIfError(r43);
    const data = r43.data;

    if (!data?.length) {
      throw new ExecutorError(API_PAM_PROJECT_NOT_FOUND);
    }

    this.logger.info(
      `[PAMProjectRepo] transferred project ${id} to ${newOwnerId}`
    );
  }

  /**
   * Looks up a Supabase Auth user id by email (service role RPC).
   *
   * @param email - Normalized email
   * @returns User id or null when not found
   * @see makes/sql/008-pam-preview-image.sql `pam_auth_user_id_by_email`
   */
  public async findAuthUserIdByEmail(email: string): Promise<string | null> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r44 = await admin.rpc('pam_auth_user_id_by_email', {
      p_email: email
    });
    this.supabaseRepo.throwIfError(r44);
    const data = r44.data;
    if (typeof data !== 'string' || !data) {
      return null;
    }
    return data;
  }

  /**
   * Returns whether an Auth user id exists (service role).
   *
   * @param userId - Auth user uuid
   */
  public async authUserExistsById(userId: string): Promise<boolean> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const result = await admin.auth.admin.getUserById(userId);
    if (result.error) {
      const err = result.error as {
        status?: number;
        code?: string;
        message?: string;
      };
      const missing =
        err.status === 404 ||
        err.code === 'user_not_found' ||
        /user not found/i.test(String(err.message ?? ''));
      if (missing) {
        return false;
      }
      this.supabaseRepo.throwIfError(result);
    }
    return Boolean(result.data.user?.id);
  }

  /**
   * Searches Auth users for transfer picker (service role RPC).
   *
   * @param query - Email substring (empty = first page)
   * @param excludeUserId - Omit current user
   * @param limit - Page size (max 50)
   * @param offset - Offset
   * @see makes/sql/009-pam-users-search-and-storage.sql
   */
  public async searchAuthUsers(params: {
    query?: string;
    excludeUserId?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ id: string; email: string }[]> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const r45 = await admin.rpc('pam_auth_users_search', {
      p_query: params.query?.trim() || '',
      p_exclude_id: params.excludeUserId || null,
      p_limit: params.limit ?? 20,
      p_offset: params.offset ?? 0
    });
    this.supabaseRepo.throwIfError(r45);
    const data = r45.data;
    if (!Array.isArray(data)) {
      return [];
    }
    return data
      .map((row) => ({
        id: String((row as { id?: string }).id || ''),
        email: String((row as { email?: string }).email || '')
      }))
      .filter((row) => row.id.length > 0);
  }

  /**
   * Uploads cover bytes to Storage and returns a public URL (cache-busted).
   *
   * @param projectId - Project id (object path prefix)
   * @param bytes - Image bytes
   * @param contentType - MIME type
   * @param bucket - Storage bucket id
   */
  public async uploadProjectPreviewImage(params: {
    projectId: string;
    bytes: ArrayBuffer | Buffer | Uint8Array;
    contentType: string;
    bucket: string;
  }): Promise<string> {
    const admin = this.supabaseRepo.getAdminSupabase();
    const ext = params.contentType.includes('png')
      ? 'png'
      : params.contentType.includes('webp')
        ? 'webp'
        : 'jpg';
    const objectPath = `projects/${params.projectId}/cover.${ext}`;
    const body =
      params.bytes instanceof ArrayBuffer
        ? new Uint8Array(params.bytes)
        : params.bytes;

    const upload = await admin.storage
      .from(params.bucket)
      .upload(objectPath, body, {
        contentType: params.contentType,
        upsert: true,
        cacheControl: '3600'
      });

    if (upload.error) {
      throw new ExecutorError(API_PAM_PREVIEW_CAPTURE_FAILED, {
        cause: upload.error
      });
    }

    const { data } = admin.storage.from(params.bucket).getPublicUrl(objectPath);
    const bust = Date.now();
    return `${data.publicUrl}${data.publicUrl.includes('?') ? '&' : '?'}v=${bust}`;
  }
}
