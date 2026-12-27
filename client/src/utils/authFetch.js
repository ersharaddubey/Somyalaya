import API from '../api/axios';

// fetch()-shaped wrapper over the shared axios client, so admin requests get the
// token, replay headers and automatic token refresh.
export default async function authFetch(url, { method = 'GET', body, headers = {} } = {}) {
  const { Authorization: _ignored, ...rest } = headers;
  let res;
  try {
    res = await API.request({ url, method, data: body, headers: rest });
  } catch (err) {
    if (!err.response) throw err;
    res = err.response;
  }
  return { ok: res.status >= 200 && res.status < 300, status: res.status, json: async () => res.data };
}
