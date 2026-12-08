const elastic = require('../../services/elastic');

exports.getIndex = async (ctx) => {
  const { index } = ctx.request.params;

  const body = await elastic.indices.get({ index }, { ignore: [404] });

  if (!body[index]) {
    ctx.throw(404, ctx.$t('errors.index.notFound', index));
  }

  ctx.body = body;
};

exports.createIndex = async (ctx) => {
  const { params } = ctx.request;
  const { index } = params;

  const exists = await elastic.indices.exists({ index });

  if (exists) {
    ctx.throw(409, ctx.$t('errors.index.alreadyExists', index));
  }

  ctx.status = 200;
  ctx.body = await elastic.indices.create({ index });
};

exports.deleteIndex = async (ctx) => {
  const { index } = ctx.request.params;

  const exists = await elastic.indices.exists({ index });

  if (!exists) {
    ctx.throw(404, ctx.$t('errors.index.notFound', index));
  }

  const result = await elastic.indices.delete({ index });
  ctx.status = result?.acknowledged ? 204 : 404;
  ctx.body = result;
};
