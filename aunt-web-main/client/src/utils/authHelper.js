import { auth } from '../config/firebase';

/**
 * Check if current user is an admin
 * Returns true/false based on custom claims
 */
export const checkAdminStatus = async () => {
  try {
    const user = auth.currentUser;
    
    if (!user) {
      return false;
    }

    // Force token refresh to get latest custom claims
    const idTokenResult = await user.getIdTokenResult(true);
    
    // Check for admin claim
    return idTokenResult.claims.admin === true;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

/**
 * Get current user's custom claims
 */
export const getUserClaims = async () => {
  try {
    const user = auth.currentUser;
    
    if (!user) {
      return null;
    }

    const idTokenResult = await user.getIdTokenResult();
    return idTokenResult.claims;
  } catch (error) {
    console.error('Error getting user claims:', error);
    return null;
  }
};

/**
 * Logout user
 */
export const logout = async () => {
  try {
    await auth.signOut();
    localStorage.removeItem('adminToken');
    localStorage.removeItem('isAdmin');
    return true;
  } catch (error) {
    console.error('Error logging out:', error);
    return false;
  }
};

/**
 * Get current Firebase user
 */
export const getCurrentUser = () => {
  return auth.currentUser;
};

/**
 * Listen to auth state changes
 */
export const onAuthStateChange = (callback) => {
  return auth.onAuthStateChanged(callback);
};
