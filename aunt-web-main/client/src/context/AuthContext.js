import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    onAuthStateChanged,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth, firestore } from '../config/firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // load profile from Firestore `users` collection
        try {
          const userRef = doc(firestore, 'users', user.uid);
          const snap = await getDoc(userRef);
          // compute a reliable emailVerified value: use Firebase's emailVerified
          // or treat Google provider users as verified
          const providerVerified = (user.providerData || []).some((p) => p.providerId === 'google.com');
          const computedVerified = Boolean(user.emailVerified) || providerVerified;

          if (snap.exists()) {
            const data = snap.data();
            // if Firestore is missing or has outdated emailVerified, merge update
            if (data.emailVerified !== computedVerified) {
              await setDoc(userRef, { emailVerified: computedVerified }, { merge: true });
              setUserProfile({ ...data, emailVerified: computedVerified });
            } else {
              setUserProfile(data);
            }
          } else {
            // create a minimal profile if missing
            const profile = {
              uid: user.uid,
              name: user.displayName || '',
              email: user.email,
              photoURL: user.photoURL || '',
              phone: '',
              createdAt: serverTimestamp(),
              role: 'customer',
              emailVerified: computedVerified,
            };
            await setDoc(userRef, profile);
            setUserProfile(profile);
          }
        } catch (err) {
          console.error('Error loading user profile:', err);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function register({ name, phone, email, password }) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name in Firebase Auth
    try {
      await updateProfile(user, { displayName: name });
    } catch (e) {
      // non-fatal
      console.warn('Unable to update profile displayName', e);
    }

    // Create user document in Firestore
    const userRef = doc(firestore, 'users', user.uid);
    const profile = {
      uid: user.uid,
      name,
      email: user.email,
      phone: phone || '',
      emailVerified: Boolean(user.emailVerified),
      createdAt: serverTimestamp(),
      role: 'customer',
    };
    await setDoc(userRef, profile);

    setUserProfile(profile);
    setCurrentUser(user);
    // Send verification email
    try {
      await sendEmailVerification(user);
    } catch (err) {
      console.warn('Unable to send verification email:', err);
    }

    return { user, profile };
  }

  async function login(email, password) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    // profile will be loaded by onAuthStateChanged
    return user;
  }

  async function logout() {
    await signOut(auth);
    setUserProfile(null);
    setCurrentUser(null);
  }

  async function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Ensure user profile exists in Firestore (do not overwrite existing data)
    try {
      const userRef = doc(firestore, 'users', user.uid);
      const snap = await getDoc(userRef);
      const providerVerified = (user.providerData || []).some((p) => p.providerId === 'google.com');
      const computedVerified = Boolean(user.emailVerified) || providerVerified;

      if (!snap.exists()) {
        const profile = {
          uid: user.uid,
          name: user.displayName || '',
          email: user.email,
          photoURL: user.photoURL || '',
          phone: '',
          role: 'customer',
          createdAt: serverTimestamp(),
          emailVerified: computedVerified,
        };
        await setDoc(userRef, profile);
        setUserProfile(profile);
      } else {
        const data = snap.data();
        if (data.emailVerified !== computedVerified) {
          await setDoc(userRef, { emailVerified: computedVerified }, { merge: true });
          setUserProfile({ ...data, emailVerified: computedVerified });
        } else {
          setUserProfile(data);
        }
      }
    } catch (err) {
      console.error('Error ensuring Google user profile:', err);
    }

    setCurrentUser(user);
    return user;
  }

  async function sendVerificationEmail() {
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user');
    return sendEmailVerification(user);
  }

  const value = {
    currentUser,
    userProfile,
    loading,
    register,
    login,
    logout,
    resetPassword,
    signInWithGoogle,
    sendVerificationEmail,
  };

  // Derived verification flag (treat Google provider users as verified)
  const isVerified = Boolean(
    currentUser?.emailVerified ||
    currentUser?.providerData?.some((provider) => provider.providerId === 'google.com')
  );

  // expose isVerified in context
  value.isVerified = isVerified;

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
