export const sendOk = (
  res,
  { status = 200, message = "Success", data = {}, meta } = {},
) => {
  const body = {
    ok: true,
    message,
    data,
  };

  if (meta) {
    body.meta = meta;
  }

  return res.status(status).json(body);
};

export const toErrorMap = (details) => {
  if (!Array.isArray(details) || details.length === 0) {
    return undefined;
  }

  return details.reduce((acc, item) => {
    const field = item.field || "body";
    if (!acc[field]) {
      acc[field] = [];
    }
    acc[field].push(item.message || "Invalid value.");
    return acc;
  }, {});
};
