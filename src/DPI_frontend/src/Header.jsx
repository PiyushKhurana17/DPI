import { useState } from "react";
import { useAuth } from "./context/AuthContext";

function Header() {
  const { identity, login, logout } = useAuth();
  const [copied, setCopied] = useState(false);

  const principal = identity
    ? identity.getPrincipal().toText()
    : null;

  const fallbackCopy = (text) => {
    return new Promise((resolve) => {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);

      textarea.select();
      textarea.setSelectionRange(0, 99999);

      document.execCommand("copy");
      document.body.removeChild(textarea);

      resolve();
    });
  };

  const copyPrincipal = async () => {
    if (!principal) return;

    await fallbackCopy(principal);
    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  return (
    <div className="window header-window">
      <div className="header-top">
        <div className="logo-title">
          <span className="logo">💎</span>
          <h1>DSurv</h1>
        </div>

        {identity ? (
          <button onClick={logout}>Logout</button>
        ) : (
          <button onClick={login}>Login</button>
        )}
      </div>

      {identity && (
        <div className="header-bottom">
          <button
            className="copy-principal-btn"
            onClick={copyPrincipal}
          >
            {copied ? "Copied!" : "copy Principal ID"}
          </button>
        </div>
      )}
    </div>
  );
}

export default Header;