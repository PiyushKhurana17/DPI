import React, { useState } from "react";
import { HttpAgent } from "@dfinity/agent";
import { createActor } from "../../declarations/DPI_backend";
import { useAuth } from "./context/AuthContext";

function Faucet() {
  const { identity } = useAuth();
  const [text, setText] = useState("Gimme gimme");

  async function handleClick() {
    if (!identity) return;

    const agent = new HttpAgent({
      identity,
      host: "http://localhost:4943",
    });

    await agent.fetchRootKey();

    const token = createActor(
      import.meta.env.VITE_DPI_BACKEND_CANISTER_ID,
      { agent }
    );

    const result = await token.payOut();
    setText(result);
  }

  return (
    <div className="blue window">
      <h2>🚰 Faucet</h2>

      <label>
        Claim 10,000 DPI tokens once per account.
      </label>

      {!identity && (
        <p className="info-text">
          Please login to use the faucet
        </p>
      )}

      <div className="trade-buttons">
        <button
          id="btn-payout"
          onClick={handleClick}
          disabled={!identity}
        >
          {identity ? text : "Login required"}
        </button>
      </div>
    </div>
  );
}

export default Faucet;
