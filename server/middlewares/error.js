const handle = (err, req, res, next) => {
  console.error("error", err);
  const errStatus = err.status || 500;
  console.log("err", err);
  const errMsg = err.message;
  res.status(errStatus).send({
    status: errStatus,
    message: errMsg,
  });
};

export default handle;
