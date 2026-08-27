import jwt from "jsonwebtoken"
import prisma from "../../lib/prisma.js"

export const checkAuth = async (req, res, next) => {
    const token =
        req.cookies?.token ||
        (req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null);

    if (!token) {
        return res.status(401).json({ success: false, message: "invalid or expired token" })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // SECURITY: Ensure the user's session wasn't explicitly killed (Ghost Token Prevention)
        const user = await prisma.user.findUnique({ where: { id: decoded.userId } })
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token",
            });
        }

        req.user = decoded
        next()

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",

        })
    }
}