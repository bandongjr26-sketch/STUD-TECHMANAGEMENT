module.exports = (error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0];
        return res.status(409).json({ message: `A record with this ${field || "value"} already exists.` });
    }
    if (error.name === "ValidationError" || error.name === "CastError" || (error instanceof SyntaxError && "body" in error)) {
        return res.status(400).json({ message: error.message });
    }
    console.error(error);
    res.status(500).json({ message: "Something went wrong. Please try again." });
};
