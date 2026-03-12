import Principal "mo:base/Principal";
import Nat "mo:base/Nat";
import Debug "mo:base/Debug";
import Array "mo:base/Array";

persistent actor Token {

  let owner : Principal =
    Principal.fromText(
      "guk5k-5tgm6-elord-vnxes-4urvm-wkmjp-53ual-mdot2-xy6d2-7udd6-mae"
    );

  let totalSupply : Nat = 1_000_000_000;
  let symbol : Text = "DPI";

  stable var balances : [(Principal, Nat)] = [
    (owner, totalSupply)
  ];

  func findBalance(p : Principal) : Nat {
    for ((account, bal) in balances.vals()) {
      if (account == p) return bal;
    };
    0
  };

  // ✅ EXISTING
  public query func getBalance(account : Principal) : async Nat {
    findBalance(account)
  };

  // ✅ ADD THIS
  public query func getTokenName() : async Text {
    symbol
  };


public shared (msg) func payOut() : async Text {
  let amount : Nat = 10_000;
  let caller = msg.caller;

  var ownerBalance : Nat = 0;
  var callerExists : Bool = false;

  // 🔍 Scan balances
  for ((p, bal) in balances.vals()) {
    if (p == owner) {
      ownerBalance := bal;
    };
    if (p == caller) {
      callerExists := true;
    };
  };

  // ❌ Already claimed
  if (callerExists) {
    return "❌ Faucet already claimed";
  };

  // ❌ Faucet empty
  if (ownerBalance < amount) {
    return "❌ Faucet empty";
  };

  // 🔁 Update balances
  var updated : [(Principal, Nat)] = [];

  for ((p, bal) in balances.vals()) {
    if (p == owner) {
      updated := Array.append(updated, [(p, bal - amount)]);
    } else {
      updated := Array.append(updated, [(p, bal)]);
    };
  };

  // ➕ Add caller with payout
  updated := Array.append(updated, [(caller, amount)]);

  balances := updated;

  Debug.print(
    "Faucet payout: 10,000 DPI → " # Principal.toText(caller)
  );

  return "✅ Payout successful: 10,000 DPI credited";
};


public shared (msg) func transfer(to : Principal, amount : Nat) : async Text {
  let from = msg.caller;

  if (from == to) {
    return "❌ Cannot transfer to self";
  };

  var fromFound : Bool = false;
  var toFound : Bool = false;
  var fromBalance : Nat = 0;
  var updated : [(Principal, Nat)] = [];

  // 🔍 First pass: read balances
  for ((p, bal) in balances.vals()) {
    if (p == from) {
      fromFound := true;
      fromBalance := bal;
    };
  };

  if (fromFound == false or fromBalance < amount) {
    return "❌ Insufficient balance";
  };

  // 🔁 Second pass: update balances
  for ((p, bal) in balances.vals()) {
    if (p == from) {
      updated := Array.append(updated, [(p, bal - amount)]);
    } else if (p == to) {
      updated := Array.append(updated, [(p, bal + amount)]);
      toFound := true;
    } else {
      updated := Array.append(updated, [(p, bal)]);
    };
  };

  // ➕ Receiver not present → add
  if (toFound == false) {
    updated := Array.append(updated, [(to, amount)]);
  };

  balances := updated;

  return "✅ Transfer successful";
};

}
