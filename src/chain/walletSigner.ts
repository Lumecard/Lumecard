import { useCallback } from "react";
import { NETWORK } from "../config/network";
import { useAuth } from "../auth/AuthProvider";
import { beacon } from "../lib/beacon";
import type { SignTx } from "./gift";

export function useWalletSigner(): SignTx | null {
  const { stellarAddress } = useAuth();
  const sign = useCallback<SignTx>(
    async (txXdr) => {
      const { signedTxXdr } = await beacon.signTransaction(txXdr, {
        networkPassphrase: NETWORK.passphrase,
        address: stellarAddress,
      });
      return signedTxXdr;
    },
    [stellarAddress],
  );
  return stellarAddress ? sign : null;
}
