function notFound(request, response) {
  response.status(404).json({ error: "The requested endpoint was not found." });
}

function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error);

  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 600) {
    return response.status(error.status).json({ error: error.message });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return response.status(400).json({ error: "The request contains invalid data." });
  }
  if (error.code === 11000) {
    return response.status(409).json({ error: "An account with that email already exists." });
  }

  console.error("Request failed:", error);
  return response.status(500).json({ error: "Something went wrong. Please try again." });
}

module.exports = { errorHandler, notFound };
