import jwt from 'jsonwebtoken';

// This is our middleware function
function authMiddleware(req, res, next) {
  // 1. Get the token from the request header
  const token = req.header('x-auth-token'); // We'll send this token from our front-end

  // 2. Check if no token is present
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  // 3. If token is found, verify it
  try {
    // 'decoded' will contain the payload we set during login (which has the user's ID)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach the user's info (from the token) to the request object
    // Now, any protected route that uses this middleware will know who the user is
    req.user = decoded.user;
    next(); // Move on to the next function (the actual route)
  } catch (err) {
    // If token is not valid (e.g., expired)
    res.status(401).json({ msg: 'Token is not valid' });
  }
}

export default authMiddleware; // <--- CHANGED THIS LINE