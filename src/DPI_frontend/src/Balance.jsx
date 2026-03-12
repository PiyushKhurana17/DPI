import React, { useState } from "react";
import { Principal } from "@dfinity/principal";
import { HttpAgent } from "@dfinity/agent";
import { createActor } from "../../declarations/DPI_backend";
import { useAuth } from "./context/AuthContext";

function Balance() {
  const { identity } = useAuth();
  const [inputValue, setInput] = useState("");
  const [balanceResult, setBalanceResult] = useState("");
  const [tokenName, setTokenName] = useState("");

  async function handleClick() {
    if (!identity) return;
    try {
      const principal = Principal.fromText(inputValue.trim());
      const CANISTER_ID =
        import.meta.env.VITE_DPI_BACKEND_CANISTER_ID;

      const agent = new HttpAgent({
        identity,
        host: "http://localhost:4943",
      });

      await agent.fetchRootKey();

      const token = createActor(CANISTER_ID, { agent });

      const balance = await token.getBalance(principal);
      const name = await token.getTokenName();

      setBalanceResult(balance.toString());
      setTokenName(name);
    } catch (err) {
      console.error(err);
      setBalanceResult("");
      setTokenName("");
    }
  }

  return (
    <div className="window white">
      <label>Check account token balance:</label>

      <input
        type="text"
        placeholder="Enter a Principal ID"
        value={inputValue}
        onChange={(e) => setInput(e.target.value)}
        disabled={!identity}
      />

      <div className="trade-buttons">
        <button onClick={handleClick} disabled={!identity}>
          {identity ? "Check Balance" : "Login required"}
        </button>
      </div>

      {balanceResult && (
        <div>
          <p className="balance-result">
            This account has a balance of{" "}
            <strong>{balanceResult}</strong> <strong>{tokenName}</strong>
          </p>
        </div>
      )}
    </div>
  );
}

export default Balance;
