import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/authContext";
import { registerUser } from "../../firebase/auth";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";
import SimpleModal from "../SimpleModal";
import { Icon, Flower } from "../icons/Icons";
import "../../css/AuthForm.css";

const Register = () => {
  const { setCurrentUser } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [staffCode, setStaffCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showStaffCode, setShowStaffCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    buttons: [],
  });

  const showModal = (title, message, buttons = []) =>
    setModalConfig({ isOpen: true, title, message, buttons });
  const closeModal = () =>
    setModalConfig((prev) => ({ ...prev, isOpen: false }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const cred = await registerUser(email, password);
      const user = cred.user;
      const isStaff = staffCode === "PALACE123";

      await updateProfile(user, {
        displayName: `${firstName} ${lastName}`.trim(),
        photoURL: photoURL || null,
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: `${firstName} ${lastName}`.trim(),
        email: user.email,
        photoURL: photoURL || null,
        role: isStaff ? "staff" : "community",
        createdAt: new Date(),
      });

      setCurrentUser(user);

      if (isStaff) {
        showModal(
          "Welcome, staff member",
          "You can now create and manage events for the community.",
          [{ label: "Get started", type: "primary", action: "continue" }],
        );
      } else {
        showModal(
          "Welcome to the community",
          "Your account is ready. RSVP to anything that looks good.",
          [{ label: "Explore events", type: "primary", action: "continue" }],
        );
      }
    } catch (err) {
      console.error("Registration error:", err);
      if (err.code === "auth/email-already-in-use") {
        setError("That email is already registered. Try signing in.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak. Use at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        setError("That email doesn’t look right.");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="page-gradient-bg" aria-hidden="true" />
      <SimpleModal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        buttons={modalConfig.buttons}
        onButtonClick={(action) => {
          closeModal();
          if (action === "continue") navigate("/");
        }}
      />

      <div className="auth-card auth-card-wide auth-card-split">
        {/* Left decorative panel */}
        <aside className="auth-side" aria-hidden="true">
          <div className="auth-side-flower">
            <Flower className="auth-side-flower-svg" />
          </div>
          <div className="auth-side-content">
            <Icon name="spark" className="auth-side-spark" />
            <h2 className="auth-side-title">
              A little
              <br />
              closer to
              <br />
              your
              <br />
              neighbours.
            </h2>
            <p className="auth-side-text">
              Good plans start here, from a quick coffee to a neighborhood
              get-together.
            </p>
          </div>
        </aside>

        {/* Right form panel */}
        <div className="auth-card-body">
          <header className="auth-head">
            <h1>Join Common Ground.</h1>
            <p className="muted">RSVP to events and keep track of what’s on.</p>
          </header>

          {error && (
            <div className="auth-error" role="alert">
              <Icon name="close" className="icon" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-field-row">
              <div className="auth-field">
                <label htmlFor="reg-first">First name</label>
                <input
                  id="reg-first"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="given-name"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="reg-last">Last name</label>
                <input
                  id="reg-last"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-email">Email address</label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password">Password</label>
              <div className="auth-password">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="auth-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  disabled={loading}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-confirm">Confirm password</label>
              <div className="auth-password">
                <input
                  id="reg-confirm"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="auth-toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  disabled={loading}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-photo">
                Photo URL <span className="optional">(optional)</span>
              </label>
              <input
                id="reg-photo"
                type="url"
                placeholder="https://…"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                disabled={loading}
              />
            </div>

            <details className="auth-staff">
              <summary>I have a staff code</summary>
              <div className="auth-field">
                <label htmlFor="reg-staff">Staff code</label>
                <div className="auth-password">
                  <input
                    id="reg-staff"
                    type={showStaffCode ? "text" : "password"}
                    placeholder="Optional"
                    value={staffCode}
                    onChange={(e) => setStaffCode(e.target.value)}
                    disabled={loading}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="auth-toggle"
                    onClick={() => setShowStaffCode((v) => !v)}
                    disabled={loading}
                    aria-label={showStaffCode ? "Hide code" : "Show code"}
                  >
                    {showStaffCode ? "Hide" : "Show"}
                  </button>
                </div>
                <p className="auth-hint">
                  Staff members can create events for the community.
                </p>
              </div>
            </details>

            <button
              type="submit"
              className="btn-primary auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account…" : "Create account"}
              {!loading && <Icon name="right" className="icon" />}
            </button>
          </form>

          <footer className="auth-foot">
            Already have an account? <Link to="/login">Sign in</Link>
          </footer>
        </div>
      </div>
    </main>
  );
};

export default Register;
