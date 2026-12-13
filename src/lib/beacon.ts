import { BeaconAuth } from "@beaconmcu/auth";
import { NETWORK } from "../config/network";

export const beacon = new BeaconAuth({
  clientId: import.meta.env.VITE_BEACON_CLIENT_ID,
  defaultNetwork: NETWORK.name,
});
