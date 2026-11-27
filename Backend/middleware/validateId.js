const mongoose = require("mongoose");

// Reject malformed :id params with a clean 404 instead of a 500 CastError
const validateId = (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Resource not found." });
  }
  next();
};

module.exports = { validateId };
