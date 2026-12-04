const elastic = require('../../services/elastic');

module.exports = async (ctx) => {
  const { index } = ctx.request.params;
  ctx.action = 'indices/search';
  ctx.type = 'json';

  const { body } = ctx.request;

  const result = await elastic.search({
    ...(body ?? {}),
    index,
    timeout: '30s',
  }, {
    headers: { 'es-security-runas-user': ctx.state.user.username },
  });

  ctx.body = result;
};
