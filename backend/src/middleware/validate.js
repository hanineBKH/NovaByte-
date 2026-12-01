// validate(schema, 'body' | 'query' | 'params') : parse avec Zod et remplace la source par la version nettoyée
module.exports = (schema, source = 'body') => (req, res, next) => {
  const parsed = schema.parse(req[source]);
  if (source === 'query') {
    // Express 5 : req.query est en lecture seule, on stocke le résultat ailleurs
    req.validatedQuery = parsed;
  } else {
    req[source] = parsed;
  }
  next();
};
