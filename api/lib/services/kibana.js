// @ts-check
const { ofetch, createFetchError } = require('ofetch');
const { parseSetCookie, stringifySetCookie } = require('cookie');
const config = require('config');

const username = config.get('elasticsearch.user');
const password = config.get('elasticsearch.password');
const host = config.get('kibana.host');
const port = config.get('kibana.port');

const authString = Buffer.from(`${username}:${password}`).toString('base64');

const DEFAULT_SPACE = 'default';
const AUTH_COOKIE = {
  name: 'sid',
  params: { httpOnly: true, path: '/kibana' },
};

/* eslint-disable max-len */
/**
 * @typedef {{ statusCode: number, error: string, message: string }} KibanaError
 * @typedef {{ acknowledged: boolean }} AcknowledgedResponse
 * @typedef {{ spaces?: string[], base?: string[], feature?: Record<string, unknown> }} KibanaPrivileges
 * @typedef {{ name: string, elasticsearch?: Record<string, unknown>, kibana: KibanaPrivileges[] }} KibanaRole
 *
 * @typedef {{
 *  id: string,
 *  name: string,
 *  description?: string,
 *  initials?: string,
 *  imageUrl?: string,
 *  color?: string
 * }} KibanaSpace
 *
 * @typedef {{
 *  id?: string,
 *  name?: string,
 *  namespaces?: string[],
 *  title?: string,
 *  typeMeta?: Record<string, unknown>,
 * }} KibanaDataView
 *
 * @typedef {{ id: string, type: string, attributes: Record<string, unknown>, updated_at?: string }} KibanaObject
 * @typedef {{ saved_objects: KibanaObject[], total: number, page: number }} KibanaFoundObjects
 */
/* eslint-enable max-len */

const headers = new Headers({
  Authorization: `Basic ${authString}`,
  // Kibana won't accept any request without this
  'kbn-xsrf': 'true',
});

const $fetch = ofetch.create({
  baseURL: `http://${host}:${port}`,
  headers,
});

/**
 * Get all spaces
 *
 * @returns {Promise<KibanaSpace[]>}
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/spaces-api-get-all.html
 */
const getSpaces = () => $fetch('/api/spaces/space');

/**
 * Get a kibana space using given id
 *
 * @param {string} id The id of the space
 *
 * @returns {Promise<KibanaSpace | KibanaError | null>} The space or the error, `null` if not found
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/spaces-api-get.html
 */
async function getSpace(id) {
  if (!id) {
    throw new Error('Missing required parameter: id');
  }

  const request = `/api/spaces/space/${id}`;
  const response = await $fetch.raw(request, { ignoreResponseError: true });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw createFetchError({ request, options: { headers }, response });
  }
  const { _data } = response;
  return _data;
}

/**
 * Create a kibana space
 *
 * @param {KibanaSpace} opts The kibana space
 *
 * @returns {Promise<KibanaSpace>} The space
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/spaces-api-post.html
 */
async function createSpace(opts) {
  const options = opts || {};

  if (!options.id) {
    throw new Error('Missing required parameter: id');
  }
  if (!options.name) {
    throw new Error('Missing required parameter: name');
  }

  return $fetch('/api/spaces/space', {
    method: 'POST',
    body: options,
  });
}

/**
 * Updates a kibana space
 *
 * @param {KibanaSpace} opts The kibana space
 *
 * @returns {Promise<KibanaSpace>} The space
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/spaces-api-put.html
 */
async function updateSpace(opts) {
  const options = opts || {};

  if (!options.id) {
    throw new Error('Missing required parameter: id');
  }
  if (!options.name) {
    throw new Error('Missing required parameter: name');
  }

  return $fetch(`/api/spaces/space/${options.id}`, {
    method: 'PUT',
    body: options,
  });
}

/**
 * Updates kibana settings
 *
 * @param {Record<string, any> & { id: string }} opts The kibana settings
 *
 * @returns {Promise<void>} The space
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/advanced-options.html
 */
async function updateSpaceSettings(opts) {
  const { id, changes } = opts || {};

  if (!id) {
    throw new Error('Missing required parameter: id');
  }

  await $fetch(`/s/${id}/api/kibana/settings`, {
    method: 'POST',
    body: { changes },
  });
}

/**
 * Delete a kibana space
 *
 * @param {string} spaceId The id of the space
 *
 * @returns {Promise<void>}
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/spaces-api-delete.html
 */
async function deleteSpace(spaceId) {
  if (!spaceId) {
    throw new Error('Missing required parameter: spaceId');
  }

  const request = `/api/spaces/space/${spaceId}`;
  const response = await $fetch.raw(request, { method: 'DELETE', ignoreResponseError: true });

  if (!response.ok && response.status !== 404) {
    throw createFetchError({ request, options: { headers }, response });
  }
}

/**
 * Create or update role using given name
 *
 * @param {string} name - Name of role.
 * @param {Map<string, { features: Record<string, string[]> }>} spaces - Map of rights,
 * key is the index value and value are the rights.
 * @param {Map<string, { privileges: string[] }>} [indices] - Map of rights,
 * key is the index value and value are the rights.
 *
 * @returns {Promise<object>}
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/role-management-api-put.html
 */
const putRole = (name, spaces, indices) => $fetch(`/api/security/role/${name}`, {
  method: 'PUT',
  body: {
    elasticsearch: {
      cluster: [],
      indices: [...(indices ?? [])].map(([index, { privileges }]) => ({
        names: [index],
        privileges,
      })),
    },
    kibana: [...spaces].map(([id, { features }]) => ({
      spaces: [id],
      feature: features,
    })),
  },
});

/**
 * Delete role using given name
 *
 * @param {string} name The name of the role
 *
 * @returns {Promise<object>}
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/role-management-api-delete.html
 */
async function deleteRole(name) {
  if (!name) {
    throw new Error('Missing required parameter: name');
  }

  return $fetch(`/api/security/role/${name}`, { method: 'DELETE' });
}

/**
 * Get role using given name
 *
 * @param {string} name The name of the role
 *
 * @returns {Promise<KibanaRole | KibanaError | null>} The role or the error, `null` if not found
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/role-management-specific-api-get.html
 */
async function getRole(name) {
  if (!name) {
    throw new Error('Missing required parameter: name');
  }

  const request = `/api/security/role/${name}`;
  const response = await $fetch.raw(request, { ignoreResponseError: true });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw createFetchError({ request, options: { headers }, response });
  }
  const { _data } = response;
  return _data;
}

/**
 * Get all roles
 *
 * @returns {Promise<KibanaRole[]>} The roles
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/role-management-api-get.html
 */
const getRoles = () => $fetch('/api/security/role');

/**
 * Get kibana saved object
 *
 * @param {Object} options
 * @param {string} options.type
 * @param {string} options.id
 * @param {string} options.spaceId
 *
 * @returns {Promise<KibanaObject | KibanaError | null>} The saved object or the error, or not found
 *
 * @see https://www.elastic.o/guide/en/kibana/7.17/saved-objects-api-get.htmlc
 */
async function getObject(options) {
  const {
    type,
    id,
    spaceId,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  const request = `${spacePrefix}/api/saved_objects/${type}/${id}`;
  const response = await $fetch.raw(request, { ignoreResponseError: true });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw createFetchError({ request, options: { headers }, response });
  }
  const { _data } = response;
  return _data;
}

/**
 * Find kibana saved objects
 *
 * @param {Object} options
 * @param {string} options.type
 * @param {string} options.spaceId
 * @param {number} [options.page]
 * @param {number} [options.perPage]
 *
 * @returns {Promise<KibanaFoundObjects>} The saved object
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/saved-objects-api-find.html
 */
async function findObjects(options) {
  const {
    type,
    spaceId,
    page,
    perPage,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/saved_objects/_find`, {
    params: {
      type,
      page: page || 1,
      per_page: perPage || 50,
    },
  });
}

/**
 * Export kibana saved objects
 *
 * @param {object} options
 * @param {string|string[]} [options.type]
 * @param {string} [options.spaceId]
 * @param {boolean} [options.excludeExportDetails]
 * @param {boolean} [options.includeReferencesDeep]
 * @param {string} [options.search]
 * @param {({ id: string, type: string })[]} [options.hasReference]
 * @param {({ id: string, type: string })[]} [options.objects]
 *
 * @returns {Promise<string>} The raw exported objects as an ndjson string
 */
async function exportObjects(options) {
  const {
    type,
    spaceId,
    excludeExportDetails,
    includeReferencesDeep,
    search,
    hasReference,
    objects,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/saved_objects/_export`, {
    method: 'POST',
    responseType: 'text',
    body: {
      type,
      excludeExportDetails,
      includeReferencesDeep,
      search,
      hasReference,
      objects,
    },
  });
}

/**
 * Import kibana saved objects
 *
 * @param {object[]|string} objects - The kibana objects, as an array of objects or ND-JSON string
 * @param {Object} options
 * @param {string} [options.spaceId]
 * @param {boolean} [options.overwrite]
 * @param {boolean} [options.createNewCopies]
 * @param {boolean} [options.compatibilityMode]
 *
 * @returns {Promise<string>} The saved object
 */
async function importObjects(objects, options) {
  const {
    spaceId,
    overwrite,
    createNewCopies,
    compatibilityMode,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';
  const ndjson = Array.isArray(objects)
    ? objects.map((o) => JSON.stringify(o)).join('\n')
    : objects;
  const formData = new FormData();

  formData.append('file', new Blob([ndjson], { type: 'application/x-ndjson' }), 'export.ndjson');

  return $fetch(`${spacePrefix}/api/saved_objects/_import`, {
    method: 'POST',
    body: formData,
    query: {
      overwrite,
      createNewCopies,
      compatibilityMode,
    },
  });
}

/**
 * Bulk delete a list of kibana saved objects
 *
 * @param {{ id: string, type: string }[]} objects - The objects to delete
 * @param {object} options
 * @param {boolean} [options.force]
 * @param {string} [options.spaceId]
 *
 * @deprecated - Deprecated but does not have any alternative for now
 * @see https://www.elastic.co/docs/api/doc/kibana/v9/operation/operation-bulkdeletesavedobjects
 *
 * @returns {Promise<string>} The saved object
 */
async function deleteSavedObjects(objects, options) {
  const {
    force,
    spaceId,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/saved_objects/_bulk_delete`, {
    method: 'POST',
    body: objects,
    query: { force },
  });
}

/**
 * Delete a kibana saved object
 *
 * @param {{ id: string, type: string }} object - The object to delete
 * @param {object} options
 * @param {boolean} [options.force]
 * @param {string} [options.spaceId]
 *
 * @returns {Promise<object>} The saved object
 */
async function deleteSavedObject(object, options) {
  const {
    force,
    spaceId,
  } = options || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/saved_objects/${object.type}/${object.id}`, {
    method: 'DELETE',
    query: { force },
  });
}

/**
 * Create a kibana data view
 *
 * @param {string} spaceId
 * @param {Object} attributes
 * @param {string} attributes.title
 * @param {string} attributes.timeFieldName
 *
 * @returns {Promise<KibanaDataView>} The saved object
 */
async function createDataView(spaceId, attributes) {
  if (!attributes?.title) {
    throw new Error('Missing required parameter: title');
  }
  if (!attributes?.timeFieldName) {
    throw new Error('Missing required parameter: timeFieldName');
  }

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';
  return $fetch(`${spacePrefix}/api/data_views/data_view`, {
    method: 'POST',
    body: { data_view: attributes },
  });
}

/**
 * Get all data views of a space
 *
 * @param {string} spaceId - ID of the space
 *
 * @returns {Promise<KibanaDataView[]>} The index patters
 */
async function getAllDataViews(spaceId) {
  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  const data = await $fetch(`${spacePrefix}/api/data_views`);

  return Array.isArray(data?.data_view) ? data.data_view : [];
}

/**
 * Find a data view with a given title in a space
 *
 * @param {string} spaceId - ID of the space
 * @param {string} title - The title to find
 *
 * @returns {Promise<KibanaDataView | null>} The index patters
 */
async function findDataViewByTitle(spaceId, title) {
  const dataViews = await getAllDataViews(spaceId);

  return dataViews.find((dataView) => dataView?.title === title) ?? null;
}

/**
 * Get the default data view of a space
 *
 * @param {string} spaceId - ID of the space
 *
 * @returns {Promise<string | null>} ID of the default data view
 */
async function getDefaultDataView(spaceId) {
  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  const data = await $fetch(`${spacePrefix}/api/data_views/default`);

  return typeof data?.data_view_id === 'string' ? data.data_view_id : null;
}

/**
 * Set the default data view of a space
 *
 * @param {string} spaceId - ID of the space
 * @param {string | null} patternId - ID of the data view to set as default
 * @param {object} [opts]
 * @param {boolean} [opts.force]
 *
 * @returns {Promise<AcknowledgedResponse>}
 */
async function setDefaultDataView(spaceId, patternId, opts) {
  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/data_views/default`, {
    method: 'POST',
    body: {
      data_view_id: patternId,
      force: opts?.force !== false,
    },
  });
}

/**
 * Export a kibana dashboard
 *
 * @param {Object} opts
 * @param {string|string[]} opts.dashboardId
 * @param {string} opts.spaceId
 *
 * @returns {Promise<{ objects: Object[] }>} The saved objects
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/dashboard-api-export.html
 */
async function exportDashboard(opts) {
  const {
    dashboardId, // Can be an array
    spaceId,
  } = opts || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/kibana/dashboards/export`, {
    params: {
      dashboard: dashboardId,
    },
  });
}

/**
 * Import a kibana dashboard
 *
 * @param {Object} opts
 * @param {{ objects: Object[] }} opts.data
 * @param {string} opts.spaceId
 * @param {boolean} [opts.force]
 *
 * @returns {Promise<{ objects: Object[] }>} The saved objects
 *
 * @see https://www.elastic.co/guide/en/kibana/7.17/dashboard-import-api.html
 */
const importDashboard = (opts) => {
  const {
    data,
    spaceId,
    force,
  } = opts || {};

  const spacePrefix = spaceId ? `/s/${spaceId}` : '';

  return $fetch(`${spacePrefix}/api/kibana/dashboards/import`, {
    method: 'POST',
    params: {
      force: !!force,
    },
    body: data,
  });
};

/**
 * Makes a request to login a user
 *
 * **USES INTERNAL API** Makes sure to update this function whenever you upgrade Kibana
 *
 * @param {string} user - The username
 * @param {string} passwd - The password
 * @param {string} currentURL - The current URL
 *
 * @returns {Promise<{ name: string, value: string, params: any }>} auth cookie
 */
async function loginUser(user, passwd, currentURL) {
  const response = await ofetch.raw('/internal/security/login', {
    method: 'POST',
    baseURL: `http://${host}:${port}`,
    headers: {
      'kbn-xsrf': 'true',
    },
    body: {
      providerType: 'basic',
      providerName: 'basic',
      currentURL,
      params: {
        username: user,
        password: passwd,
      },
    },
  });

  const cookies = response.headers.getSetCookie().map((str) => parseSetCookie(str));
  const authCookie = cookies.find((cookie) => cookie.name === AUTH_COOKIE.name);
  if (!authCookie) {
    throw new Error('Auth cookie not found in Kibana response');
  }

  // Keep track of params used to set cookie
  const { name, value, ...params } = authCookie;
  return { name, value: value || '', params };
}

/**
 * Makes a request to logout a user
 *
 * **USES INTERNAL API** Makes sure to update this function whenever you upgrade Kibana
 *
 * @param {string} authToken - Cookie used to auth to Kibana
 *
 * @returns {Promise<void>} auth cookie
 */
async function logoutUser(authToken) {
  await ofetch('/api/security/logout', {
    method: 'GET',
    baseURL: `http://${host}:${port}`,
    headers: {
      Cookies: stringifySetCookie({
        name: AUTH_COOKIE.name,
        value: authToken,
        ...AUTH_COOKIE.params,
        path: '/',
      }),
    },
    redirect: 'manual',
  });
}

module.exports = {
  DEFAULT_SPACE,
  AUTH_COOKIE,
  getSpaces,
  getSpace,
  createSpace,
  updateSpace,
  updateSpaceSettings,
  deleteSpace,
  putRole,
  deleteRole,
  getRole,
  getRoles,
  createDataView,
  getDefaultDataView,
  setDefaultDataView,
  getAllDataViews,
  findDataViewByTitle,
  findObjects,
  getObject,
  exportObjects,
  importObjects,
  deleteSavedObjects,
  deleteSavedObject,
  exportDashboard,
  importDashboard,
  loginUser,
  logoutUser,
};
