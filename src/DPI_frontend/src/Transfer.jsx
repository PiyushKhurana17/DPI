import React, { useState } from "react";
import { HttpAgent } from "@dfinity/agent";
import { Principal } from "@dfinity/principal";
import { createActor } from "../../declarations/DPI_backend";
import { useAuth } from "./context/AuthContext";

function Transfer() {
  const { identity } = useAuth();
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [isDisabled, setIsDisabled] = useState(false);

  async function handleClick() {
    if (!identity) return;

    setIsDisabled(true);
    try {
      const CANISTER_ID = import.meta.env.VITE_DPI_BACKEND_CANISTER_ID;

      if (!CANISTER_ID) {
        throw new Error("Missing backend canister ID");
      }

      const receiver = Principal.fromText(toAccount.trim());
      const value = BigInt(amount);

      if (value <= 0n) {
        throw new Error("Amount must be greater than 0");
      }

      const agent = new HttpAgent({
        identity,
        host: "http://localhost:4943",
      });

      await agent.fetchRootKey();

      const token = createActor(CANISTER_ID, { agent });

      const result = await token.transfer(receiver, value);
      setStatus(result);
    } catch (err) {
      console.error(err);
      setStatus("❌ Transfer failed");
    }
    setIsDisabled(false);
  }

  return (
    <div className="window white">
      <div className="transfer">
        <fieldset>
          <legend>To Account</legend>
          <input
            type="text"
            value={toAccount}
            onChange={(e) => setToAccount(e.target.value)}
            placeholder="Principal ID"
            disabled={!identity}
          />
        </fieldset>

        <fieldset>
          <legend>Amount</legend>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={!identity}
          />
        </fieldset>

        <p className="trade-buttons">
          <button
            id="btn-transfer"
            onClick={handleClick}
            disabled={isDisabled || !identity}
          >
            {identity ? "Transfer" : "Login required"}
          </button>
        </p>
        <p className="update-transfer">{status}</p>
      </div>
    </div>
  );
}

export default Transfer;
