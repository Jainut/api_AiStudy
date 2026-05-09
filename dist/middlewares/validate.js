export function validate(schema) {
    return (req, _res, next) => {
        const parsed = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });
        if (!parsed.success) {
            return next(parsed.error);
        }
        req.body = parsed.data.body ?? req.body;
        req.params = parsed.data.params ?? req.params;
        req.query = parsed.data.query ?? req.query;
        next();
    };
}
